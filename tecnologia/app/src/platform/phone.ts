// The phone's dialer and messages app (RF-27, decision 4): the app only opens them with the number or the text
// ready. It never calls nor sends by itself, and asks for no CALL_PHONE nor SEND_SMS.
export type Phone = {
  // Opens the dialer with the number. false: the phone has no dialer.
  call(number: string): Promise<boolean>;
  // Opens the messages app with the recipients and the text. false: it could not be opened.
  message(numbers: readonly string[], text: string): Promise<boolean>;
};
