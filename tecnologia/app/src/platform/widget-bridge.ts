// The log widget on the Android home screen (RF-50, decision 13). The app only says what the widget shows; the
// widget never reads the log. `day`: the local date the state is about, so the widget turns to «Registrar hoy» at
// midnight without the app. `enabled`: false when the remote configuration turns the widget off.
export type WidgetState = { signedIn: boolean; loggedToday: boolean; count: number; day: string; enabled: boolean };

export type WidgetBridge = {
  // Draws the widget again with this state. Without a widget on the home screen it does nothing.
  refresh(state: WidgetState): void;
  // Whether this phone has the widget at all (Android only), to invite the person to place it (decision 21).
  supported(): boolean;
  // Whether one of the two sizes is already on the home screen.
  isPlaced(): Promise<boolean>;
  // Opens Android's own notice to place the widget. false: the launcher cannot.
  pin(): Promise<boolean>;
};
