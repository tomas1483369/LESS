module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Drizzle: las migraciones .sql se importan como texto
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
