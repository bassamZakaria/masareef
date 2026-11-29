import { NativeModule, requireOptionalNativeModule } from "expo";

import type { SmsReaderModuleEvents } from "./SmsReader.types";

declare class SmsReaderModule extends NativeModule<SmsReaderModuleEvents> {
  hasPermission(): boolean;
  drainPending(): Promise<string[]>;
  readInbox(sinceMs: number): Promise<string[]>;
}

export default requireOptionalNativeModule<SmsReaderModule>("SmsReader");
