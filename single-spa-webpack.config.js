const singleSpaAngularWebpack =
  require("single-spa-angular/lib/webpack").default;

module.exports = (angularWebpackConfig, options) => {
  const config = singleSpaAngularWebpack(angularWebpackConfig, options);

  // For root-config loadApp() using native import(), emit ESM entry exports.
  config.output.libraryTarget = "module";
  delete config.output.library;
  config.output.publicPath = "auto";
  config.experiments = {
    ...(config.experiments || {}),
    outputModule: true,
  };
  // Ensure Zone.js is bundled with this MF to avoid NG0908 at runtime.
  if (Array.isArray(config.externals)) {
    config.externals = config.externals.filter((item) => item !== "zone.js");
  }

  return config;
};