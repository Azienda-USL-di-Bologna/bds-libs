export const PalettaDiBlu = {
  //Paletta per il blu
  50: "#f5f7fa",
  100: "#e0e6ed",
  200: "#c1cdd9",
  300: "#9baabe",
  400: "#7589a3",
  500: "#4f6888",
  600: "#2e4a65", // Colore di riferimento
  700: "#263d53",
  800: "#1d2f40",
  900: "#14212e",
  950: "#0b111a",
};
export const PalettaDiPurple = {
  // paletta color babel
  50: "#fdf5f9",
  100: "#f7d9e7",
  200: "#ebbdd5",
  300: "#dfa1c3",
  400: "#d385b1",
  500: "#b15c8c",
  600: "#993366", // Colore di riferimento
  700: "#7d2a53",
  800: "#612040",
  900: "#45162d",
  950: "#290c1a",
};

export const BabelBlueDefault = {
  semantic: {
    primary: PalettaDiBlu,
    toast: {
      colorScheme: {
        light: {
          success: {
            background: "{green.700}",
          },
        },
      },
    },
  },
};

export const BabelPurpleDefault = {
  semantic: {
    primary: PalettaDiPurple,
    toast: {
      colorScheme: {
        light: {
          success: {
            background: "{green.700}",
          },
        },
      },
    },
  },
};
