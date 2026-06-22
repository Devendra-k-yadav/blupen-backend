const fs = require('fs');
const path = require('path');



function updateEnvFile(newEnvVars ,file) {
    console.log(newEnvVars,file)
  const envPath = path.resolve(__dirname, file);
  let envContent = '';

  
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf-8');
  }

  const envLines = envContent.split('\n').filter(Boolean);
  const envMap = {};

  
  envLines.forEach(line => {
    const [key, ...valueParts] = line.split('=');
    envMap[key.trim()] = valueParts.join('=').trim();
  });

  
  for (const [key, value] of Object.entries(newEnvVars)) {
    envMap[key] = value;
  }

  
  const updatedEnv = Object.entries(envMap)
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  fs.writeFileSync(envPath, updatedEnv, 'utf-8');
  console.log('✅ .env file updated with Vault keys.');
}

module.exports = { updateEnvFile };
