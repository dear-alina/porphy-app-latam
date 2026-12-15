// The log widget on the Android home screen (RF-50, decision 13). The app only says what the widget shows; the
// widget never reads the log. `day`: the local date the state is about, so the widget turns to «Registrar hoy» at
// midnight without the app. `enabled`: false when the remote configuration turns the widget off.
export type WidgetState = { signedIn: boolean; loggedToday: boolean; count: number; day: string; enabled: boolean };

export type WidgetBridge = {
  // Draws the widget again with this state. Without a widget on the home screen it does nothing.
  refresh(state: WidgetState): void;
};
