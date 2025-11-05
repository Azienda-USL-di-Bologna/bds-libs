import { KrintHeaders } from "./definitions";

export class UtilityFunctions {
  public static cloneObj(c: any): any {
    const row = {};
    for (const prop in c) {
      row[prop] = c[prop];
    }
    return row;
  }

  public static buildKrintHeaders(_logga: boolean): any {
    const krintHeaders: KrintHeaders = {
      logga: _logga,
    };
    const additionalHeaders = {
      krint: window.btoa(JSON.stringify(krintHeaders)),
    };
    return additionalHeaders;
  }

  public static contentTypesEnabledForPreview = ["text/html", "application/pdf", "text/plain", "image/jpeg", "image/png"];

  /**
   * Fa partire il download dell'allegato passato
   * @param data è il blob dell'allegato
   * @param type è il content-type dell'allegato
   * @param filename
   * @param preview dice se l'allegato deve essere scaricato o aperto in anteprima (laddove sia consentita l'anteprima)
   */
  public static downLoadFile(data: any, type: string, filename: string, preview: boolean = false) {
    const blob = new Blob([data], { type: type });
    const url = window.URL.createObjectURL(blob);
    if (preview && this.contentTypesEnabledForPreview.indexOf(type) > -1) {
      const pwa = window.open(url);
      if (!pwa || pwa.closed || typeof pwa.closed === "undefined") {
        alert("L'apertura del pop-up è bloccata dal tuo browser. Per favore disabilita il blocco.");
      } else {
        setTimeout(() => {
          // console.log("FILE = ", filename, type);
          if (type && type === "application/pdf") {
            pwa.document
              .getElementsByTagName("html")[0]
              .appendChild(document.createElement("head"))
              .appendChild(document.createElement("title"))
              .appendChild(document.createTextNode(filename));
          } else {
            pwa.document.title = filename;
          }
          pwa.document
            .getElementsByTagName("html")[0]
            .getElementsByTagName("body")[0]
            .getElementsByTagName("img")[0].style.width = "100%";
        }, 0);
      }
    } else {
      const anchor = document.createElement("a");
      anchor.setAttribute("type", "hidden");
      anchor.download = filename;
      anchor.href = url;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    }
  }

  // Encoding UTF-8 ⇢ base64
  public static b64EncodeUnicode(str): string {
    return btoa(
      encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (match, p1) {
        return String.fromCharCode(parseInt(p1, 16));
      })
    );
  }

  // Decoding base64 ⇢ UTF-8
  public static b64DecodeUnicode(str): string {
    return decodeURIComponent(
      Array.prototype.map
        .call(atob(str), function (c) {
          return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );
  }
}
