using System.Net;
using System.Text;
using System.Text.Json;
using Microsoft.Win32;

namespace ResolutionAgent
{
    public class AppConfig
    {
        public string IpAddress { get; set; } = "127.0.0.1";
        public int Port { get; set; } = 8080;
    }

    public class LogForm : Form
    {
        private TextBox txtLogs;

        public LogForm(Icon appIcon)
        {
            Text = "Resolution Agent - Logi";
            Size = new Size(600, 400);
            StartPosition = FormStartPosition.CenterScreen;
            Icon = appIcon;

            txtLogs = new TextBox
            {
                Multiline = true,
                ReadOnly = true,
                ScrollBars = ScrollBars.Vertical,
                Dock = DockStyle.Fill,
                BackColor = Color.FromArgb(30, 30, 30),
                ForeColor = Color.FromArgb(0, 255, 128),
                Font = new Font("Consolas", 9.5f)
            };

            Controls.Add(txtLogs);

            FormClosing += (s, e) =>
            {
                e.Cancel = true;
                Hide();
            };
        }

        public void AppendLog(string message)
        {
            if (InvokeRequired)
            {
                Invoke(new Action<string>(AppendLog), message);
            }
            else
            {
                string timestamp = DateTime.Now.ToString("HH:mm:ss");
                txtLogs.AppendText($"[{timestamp}] {message}{Environment.NewLine}");
            }
        }
    }

    static class Program
    {
        private static readonly List<StreamWriter> clients = new List<StreamWriter>();
        private static readonly object clientsLock = new object();
        private static HttpListener? listener;
        private static NotifyIcon? trayIcon;
        private static LogForm? logForm;
        private static Icon currentIcon = SystemIcons.Application;

        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            // Wczytanie niestandardowej ikony z pliku (jeśli istnieje)
            string iconPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "ResolutionAgent.ico");
            if (File.Exists(iconPath))
            {
                try
                {
                    currentIcon = new Icon(iconPath);
                }
                catch
                {
                    // W razie błędu zostaje ikona domyślna
                }
            }

            // Inicjalizacja okna logów z nową ikoną
            logForm = new LogForm(currentIcon);
            Log("Uruchamianie Resolution Agent...");

            // 1. Wczytanie konfiguracji z pliku JSON
            var config = LoadConfiguration();

            // 2. Konfiguracja serwera HTTP / SSE
            listener = new HttpListener();
            string prefix = $"http://{config.IpAddress}:{config.Port}/events/";
            listener.Prefixes.Add(prefix);

            try
            {
                listener.Start();
                Log($"Serwer SSE uruchomiony na {prefix}");
            }
            catch (Exception ex)
            {
                Log($"Błąd uruchamiania serwera: {ex.Message}");
                MessageBox.Show($"Nie udało się uruchomić serwera SSE: {ex.Message}", "Błąd", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return;
            }

            Task.Run(() => HandleIncomingConnections(listener));

            // 3. Podpięcie pod zdarzenie systemowe zmiany rozdzielczości
            SystemEvents.DisplaySettingsChanged += (sender, e) =>
            {
                Log("Wykryto zmianę topologii ekranów w systemie!");
                BroadcastResolution();
            };

            // 4. Konfiguracja ikony w zasobniku systemowym
            trayIcon = new NotifyIcon
            {
                Icon = currentIcon,
                Text = "Resolution Agent (SSE)",
                Visible = true
            };

            var contextMenu = new ContextMenuStrip();
            contextMenu.Items.Add("Pokaż logi", null, (s, e) => {
                if (logForm != null)
                {
                    logForm.Show();
                    logForm.WindowState = FormWindowState.Normal;
                    logForm.BringToFront();
                }
            });
            contextMenu.Items.Add(new ToolStripSeparator());
            contextMenu.Items.Add("Wyjdź", null, (s, e) => {
                listener?.Stop();
                trayIcon.Visible = false;
                logForm?.Dispose();
                Application.Exit();
            });

            trayIcon.ContextMenuStrip = contextMenu;

            trayIcon.DoubleClick += (s, e) => {
                if (logForm != null)
                {
                    logForm.Show();
                    logForm.WindowState = FormWindowState.Normal;
                    logForm.BringToFront();
                }
            };

            Application.Run();
        }

        private static void Log(string message)
        {
            logForm?.AppendLog(message);
        }

        private static AppConfig LoadConfiguration()
        {
            string configPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "config.json");
            if (File.Exists(configPath))
            {
                try
                {
                    string json = File.ReadAllText(configPath);
                    Log("Wczytano konfigurację z pliku config.json.");
                    return JsonSerializer.Deserialize<AppConfig>(json) ?? new AppConfig();
                }
                catch (Exception ex)
                {
                    Log($"Błąd odczytu config.json, użyto domyślnych: {ex.Message}");
                }
            }
            else
            {
                var defaultConfig = new AppConfig();
                try
                {
                    File.WriteAllText(configPath, JsonSerializer.Serialize(defaultConfig, new JsonSerializerOptions { WriteIndented = true }));
                    Log("Utworzono domyślny plik config.json.");
                }
                catch { /* Ignorujemy */ }
                return defaultConfig;
            }
            return new AppConfig();
        }

        static async Task HandleIncomingConnections(HttpListener listener)
        {
            while (listener.IsListening)
            {
                try
                {
                    var context = await listener.GetContextAsync();
                    _ = Task.Run(() => ProcessClientRequestAsync(context));
                }
                catch (HttpListenerException)
                {
                    break;
                }
                catch (Exception ex)
                {
                    Log($"Błąd pętli nasłuchującej: {ex.Message}");
                }
            }
        }

        static async Task ProcessClientRequestAsync(HttpListenerContext context)
        {
            StreamWriter? writer = null;
            try
            {
                var request = context.Request;
                var response = context.Response;

                response.Headers.Add("Access-Control-Allow-Origin", "*");
                response.Headers.Add("Access-Control-Allow-Methods", "GET, OPTIONS");
                response.Headers.Add("Access-Control-Allow-Headers", "*");
                response.Headers.Add("Access-Control-Allow-Private-Network", "true");

                if (request.HttpMethod == "OPTIONS")
                {
                    response.StatusCode = (int)HttpStatusCode.OK;
                    response.Close();
                    return;
                }

                if (request.Url?.AbsolutePath.TrimEnd('/') == "/events")
                {
                    response.ContentType = "text/event-stream";
                    response.Headers.Add("Cache-Control", "no-cache");
                    response.Headers.Add("Connection", "keep-alive");
                    response.SendChunked = true; // Kluczowe dla SSE - wyłącza buforowanie HTTP.sys

                    var output = response.OutputStream;
                    writer = new StreamWriter(output, Encoding.UTF8);

                    lock (clientsLock)
                    {
                        clients.Add(writer);
                    }

                    Log("Klient Angular połączył się przez SSE!");
                    SendResolutionToClient(writer);

                    // Pętla utrzymująca połączenie otwarte. 
                    // W przypadku rozłączenia klienta, Task.Delay lub heartbeat wywoła wyjątek, który obsłużymy w bloku catch.
                    while (true)
                    {
                        await Task.Delay(15000); // Heartbeat co 15 sekund zapobiegający timeoutom i sprawdzający stan połączenia
                        lock (clientsLock)
                        {
                            writer.Write(":\n\n"); // Komentarz SSE jako heartbeat
                            writer.Flush();
                        }
                    }
                }
                else
                {
                    response.StatusCode = (int)HttpStatusCode.NotFound;
                    response.Close();
                }
            }
            catch (Exception)
            {
                // Klient się rozłączył (wypadł wyjątek przy zapisie/flushu)
                if (writer != null)
                {
                    lock (clientsLock)
                    {
                        clients.Remove(writer);
                    }
                    writer.Dispose();
                }
                Log("Klient Angular rozłączył się.");
            }
        }

        static void BroadcastResolution()
        {
            int width = SystemInformation.VirtualScreen.Width;
            int height = SystemInformation.VirtualScreen.Height;
            string jsonInfo = $"{{\"width\": {width}, \"height\": {height}}}";
            string sseMessage = $"data: {jsonInfo}\n\n";

            lock (clientsLock)
            {
                var disconnectedClients = new List<StreamWriter>();
                foreach (var client in clients)
                {
                    try
                    {
                        client.Write(sseMessage);
                        client.Flush();
                    }
                    catch
                    {
                        disconnectedClients.Add(client);
                    }
                }

                foreach (var client in disconnectedClients)
                {
                    clients.Remove(client);
                    client.Dispose();
                }
            }

            Log($"Wysłano broadcast rozdzielczości: {width}x{height}");
        }

        static void SendResolutionToClient(StreamWriter writer)
        {
            try
            {
                int width = SystemInformation.VirtualScreen.Width;
                int height = SystemInformation.VirtualScreen.Height;
                string jsonInfo = $"{{\"width\": {width}, \"height\": {height}}}";
                writer.Write($"data: {jsonInfo}\n\n");
                writer.Flush();
                Log($"Wysłano stan początkowy: {width}x{height}");
            }
            catch (Exception ex)
            {
                Log($"Błąd wysyłania stanu początkowego: {ex.Message}");
                throw; // Rzucamy dalej, żeby pętla wyżej wiedziała o rozłączeniu klienta
            }
        }
    }
}