@echo off
REM ==============================================
REM Environment Setup Script (Windows)
REM ==============================================
REM Quickly copy all .env.example files to .env

echo.
echo 🚀 Setting up environment files...
echo.

REM Root
if not exist .env (
  copy .env.example .env >nul
  echo ✅ Created .env
) else (
  echo ⚠️  .env already exists (skipped)
)

REM Services
if not exist apps\services\api-gateway\.env (
  copy apps\services\api-gateway\.env.example apps\services\api-gateway\.env >nul
  echo ✅ Created apps\services\api-gateway\.env
) else (
  echo ⚠️  apps\services\api-gateway\.env already exists (skipped)
)

if not exist apps\services\auth-service\.env (
  copy apps\services\auth-service\.env.example apps\services\auth-service\.env >nul
  echo ✅ Created apps\services\auth-service\.env
) else (
  echo ⚠️  apps\services\auth-service\.env already exists (skipped)
)

if not exist apps\services\user-service\.env (
  copy apps\services\user-service\.env.example apps\services\user-service\.env >nul
  echo ✅ Created apps\services\user-service\.env
) else (
  echo ⚠️  apps\services\user-service\.env already exists (skipped)
)

if not exist apps\services\property-service\.env (
  copy apps\services\property-service\.env.example apps\services\property-service\.env >nul
  echo ✅ Created apps\services\property-service\.env
) else (
  echo ⚠️  apps\services\property-service\.env already exists (skipped)
)

if not exist apps\services\transaction-service\.env (
  copy apps\services\transaction-service\.env.example apps\services\transaction-service\.env >nul
  echo ✅ Created apps\services\transaction-service\.env
) else (
  echo ⚠️  apps\services\transaction-service\.env already exists (skipped)
)

REM Frontend
if not exist apps\web\.env.local (
  copy apps\web\.env.example apps\web\.env.local >nul
  echo ✅ Created apps\web\.env.local
) else (
  echo ⚠️  apps\web\.env.local already exists (skipped)
)

REM Contracts
if not exist packages\contracts\.env (
  copy packages\contracts\.env.example packages\contracts\.env >nul
  echo ✅ Created packages\contracts\.env
) else (
  echo ⚠️  packages\contracts\.env already exists (skipped)
)

REM Database
if not exist packages\database\.env (
  copy packages\database\.env.example packages\database\.env >nul
  echo ✅ Created packages\database\.env
) else (
  echo ⚠️  packages\database\.env already exists (skipped)
)

echo.
echo ✨ Environment files created!
echo.
echo 📝 Next steps:
echo   1. Update RPC URLs in .env files (get from Alchemy or Infura)
echo   2. Generate JWT secrets (use online generator or Node.js)
echo   3. Add your private key for contract deployment
echo   4. Deploy contracts: cd packages\contracts ^&^& npm run deploy:sepolia
echo   5. Update contract addresses in service .env files
echo.
echo 📖 See ENV_SETUP.md for detailed instructions
echo.
pause
