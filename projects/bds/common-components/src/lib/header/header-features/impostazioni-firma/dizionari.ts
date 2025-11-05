export const tipi = [
  { label: "CNS", value: "CNS" },
  { label: "Remota", value: "REMOTA" },
];
export const modalita = [
  { label: "Firma semplice WebStart", value: "WEBSTART" },
  { label: "Firma semplice Applet", value: "APPLET" },
  { label: "Firma JR", value: "JR" },
  { label: "Firma JNJ", value: "JNJ" },
];
export const providers = [
  { label: "Aruba", value: "ARUBA" },
  { label: "Infocert", value: "INFOCERT" },
  { label: "Namirial", value: "NAMIRIAL" },
  { label: "Medas", value: "MEDAS" }
];
export const mapAllEnum = {
  ARUBA: "Aruba",
  CNS: "CNS",
  REMOTA: "Remota",
  WEBSTART: "Firma semplice WebStart",
  INFOCERT: "Infocert",
  NAMIRIAL: "Namirial",
  MEDAS: "Medas",
  APPLET: "Firma semplice Applet",
  JR: "Firma JR",
  JNJ: "Firma JNJ",
};
export const aruba = {
  mode: [
    { label: "Token", value: "Token" },
    { label: "Telefonata", value: "Telefonata" },
    { label: "App", value: "App" },
  ],
};
export const infocert = {
  mode: [
    { label: "OTP", value: "OTP" },
    { label: "AUTO", value: "AUTOMATICA" },
  ],
};
export const namirial = {
  mode: [
    { label: "OTP", value: "OTP" },
    { label: "AUTO", value: "AUTOMATICA" },
  ],
};
export const medas = {
  mode: [
    { label: "AUTO", value: "AUTO_DETECT" }
  ],
};
