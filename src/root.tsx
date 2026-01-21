import { component$, isDev } from "@builder.io/qwik";
import { QwikCityProvider, RouterOutlet } from "@builder.io/qwik-city";
import { RouterHead } from "./components/router-head/router-head";

// UnoCSS imports
import "@unocss/reset/tailwind.css";
import "virtual:uno.css";

import "./global.css";

// Theme initialization script - runs before paint to prevent flash
const themeScript = `
(function() {
  try {
    var theme = localStorage.getItem('tsukino_theme') || 'default';
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

export default component$(() => {
  return (
    <QwikCityProvider>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <meta name="theme-color" content="#0a0a0f" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        {!isDev && (
          <link
            rel="manifest"
            href={`${import.meta.env.BASE_URL}manifest.json`}
          />
        )}
        {/* Theme init script - must run before body renders */}
        <script dangerouslySetInnerHTML={themeScript} />
        <RouterHead />
      </head>
      <body lang="en">
        <RouterOutlet />
      </body>
    </QwikCityProvider>
  );
});

