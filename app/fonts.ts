import { Google_Sans_Code, Onest, Redaction_20 } from "next/font/google";

export const displayFont = Redaction_20({
    weight: "400",
    subsets: ["latin"],
    display: "swap",
    variable: "--font-redaction-20",
});

export const bodyFont = Onest({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-onest",
});

export const monoFont = Google_Sans_Code({
    subsets: ["latin"],
    display: "swap",
    preload: false,
    variable: "--font-google-sans-code",
});

export const fontVariables = [
    displayFont.variable,
    bodyFont.variable,
    monoFont.variable,
].join(" ");
