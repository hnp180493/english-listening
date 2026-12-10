// A device to start a graphics test from (graphics.test.ts): a plain desktop, anything may be overridden.
import type { DeviceInfo } from './graphics';

export const DEFAULT_TEST_DEVICE: DeviceInfo = { gpu: '', dpr: 1, memoryGb: 8, cores: 8, phone: false };

export const device = (over: Partial<DeviceInfo>): DeviceInfo => ({ ...DEFAULT_TEST_DEVICE, ...over });
