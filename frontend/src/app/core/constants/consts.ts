import { WindowSize } from '../types';
import { environment } from 'src/environments/environment';

// ROUTER PATHS

export enum RouterPaths {
  NO_LAYOUT = 'no-layout',
  DESKTOP = 'desktop',
}

// PC resolution agent
export const PC_RESOLUTION_AGENT_IP = environment.PC_RESOLUTION_AGENT_IP;

export const PC_RESOLUTION_AGENT_PORT = environment.PC_RESOLUTION_AGENT_PORT;

export const PC_RESOLUTION_AGENT_ENDPOINT = environment.PC_RESOLUTION_AGENT_ENDPOINT;
