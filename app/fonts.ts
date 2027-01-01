import { Google_Sans_Code, Inter } from "next/font/google";

export const bodyFont = Inter({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-inter",
});

export const monoFont = Google_Sans_Code({
    subsets: ["latin"],
    display: "swap",
    preload: false,
    variable: "--font-google-sans-code",
});

export const fontVariables = [bodyFont.variable, monoFont.variable].join(" ");
