package com.fluxa.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(FluxaSavePlugin.class);
    super.onCreate(savedInstanceState);
  }
}
