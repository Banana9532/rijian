package cn.rijian.calendar;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.net.Uri;
import java.io.IOException;

public class MainActivity extends Activity {
 private WebView web;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  web=new WebView(this);
  web.setOnApplyWindowInsetsListener((v,insets)->{
   v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
   return insets;
  });
  setContentView(web);
  WebSettings settings=web.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setAllowContentAccess(false);
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){
    if(req.getUrl().toString().equals("https://open-meteo.com/")){
     try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,req.getUrl()));}
     catch(android.content.ActivityNotFoundException ignored){}
    }
    return true;
   }
   @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
    Uri uri=req.getUrl();
    String host=uri.getHost();
    if("https".equals(uri.getScheme())&&("api.github.com".equals(host)||"api.open-meteo.com".equals(host)||"geocoding-api.open-meteo.com".equals(host)))return null;
    if("app.local".equals(host)&&uri.getPath()!=null&&uri.getPath().matches("/[a-z0-9]+[.][a-z]+")){
     String file=uri.getPath().substring(1);
     String mime=file.endsWith(".js")?"application/javascript":file.endsWith(".css")?"text/css":file.endsWith(".png")?"image/png":file.endsWith(".html")?"text/html":"application/manifest+json";
     try{return new WebResourceResponse(mime,"UTF-8",getAssets().open(file));}catch(IOException ignored){}
    }
    return new WebResourceResponse("text/plain","UTF-8",null);
   }
  });
  web.loadUrl("https://app.local/index.html");
 }
 @Override public void onBackPressed(){
  web.evaluateJavascript("document.querySelector('dialog').open",result->{
   if("true".equals(result)) web.evaluateJavascript("document.querySelector('dialog').close()",null);
   else moveTaskToBack(true);
  });
 }
}