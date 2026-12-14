const fs = require('fs');
require('dotenv').config();

const targetPath = './src/environments/environment.ts';
const envConfigFile = `
export const environment = {
  PC_RESOLUTION_AGENT_IP: '${process.env.PC_RESOLUTION_AGENT_IP || 'http://127.0.0.1'}',
  PC_RESOLUTION_AGENT_PORT: ${process.env.PC_RESOLUTION_AGENT_PORT || 8080},
  PC_RESOLUTION_AGENT_ENDPOINT: '${process.env.PC_RESOLUTION_AGENT_ENDPOINT || "'events'"}',
  BACKEND_PATH: '${process.env.BACKEND_PATH || 'localhost'}',
  BACKEND_PORT: ${process.env.BACKEND_PORT || 5000}
};
`;

fs.writeFileSync(targetPath, envConfigFile);
console.log(`Zapisano zmienne środowiskowe do ${targetPath}`);
