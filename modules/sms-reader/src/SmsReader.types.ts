export type SmsReaderModuleEvents = {
  onSms: (event: { body: string }) => void;
};
