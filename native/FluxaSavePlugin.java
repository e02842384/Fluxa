package com.fluxa.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;

@CapacitorPlugin(name = "FluxaSave")
public class FluxaSavePlugin extends Plugin {
  private OutputStream out;
  private Uri cur;
  private String curName;

  @PluginMethod
  public void open(PluginCall call) {
    String name = call.getString("name");
    String mime = call.getString("mime", "application/octet-stream");
    if (name == null) { call.reject("name required"); return; }
    if (Build.VERSION.SDK_INT < 29) { call.reject("Android 10+ required"); return; }
    try {
      closeQuiet();
      ContentResolver r = getContext().getContentResolver();
      ContentValues v = new ContentValues();
      v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
      v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
      v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Fluxa");
      v.put(MediaStore.MediaColumns.IS_PENDING, 1);
      cur = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
      if (cur == null) { call.reject("insert failed"); return; }
      out = r.openOutputStream(cur);
      curName = name;
      call.resolve();
    } catch (Exception e) {
      call.reject(String.valueOf(e.getMessage()));
    }
  }

  @PluginMethod
  public void write(PluginCall call) {
    try {
      byte[] b = Base64.decode(call.getString("data", ""), Base64.DEFAULT);
      out.write(b);
      call.resolve();
    } catch (Exception e) {
      call.reject(String.valueOf(e.getMessage()));
    }
  }

  @PluginMethod
  public void close(PluginCall call) {
    try {
      out.flush();
      out.close();
      out = null;
      ContentValues v = new ContentValues();
      v.put(MediaStore.MediaColumns.IS_PENDING, 0);
      getContext().getContentResolver().update(cur, v, null, null);
      JSObject ret = new JSObject();
      ret.put("path", "Download/Fluxa/" + curName);
      call.resolve(ret);
    } catch (Exception e) {
      call.reject(String.valueOf(e.getMessage()));
    }
  }

  private void closeQuiet() {
    try { if (out != null) out.close(); } catch (Exception e) { }
    out = null;
  }
}
