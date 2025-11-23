const fs = require('fs');
const path = require('path');

const gradlePath = path.join(
  __dirname,
  'node_modules',
  'react-native-sqlite-storage',
  'platforms',
  'android',
  'build.gradle'
);

fs.readFile(gradlePath, 'utf8', (err, data) => {
  if (err) {
    console.error('Error leyendo el archivo build.gradle:', err);
    return;
  }

  const updatedData = data.replace(/jcenter\(\)/g, 'mavenCentral()');

  fs.writeFile(gradlePath, updatedData, 'utf8', (err) => {
    if (err) {
      console.error('Error escribiendo el archivo build.gradle:', err);
    } else {
      console.log('Repositorio jcenter() reemplazado por mavenCentral() en react-native-sqlite-storage.');
    }
  });
});