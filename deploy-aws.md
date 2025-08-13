# 🚀 Guia de Deploy do Bot Discord na AWS

## 📋 Pré-requisitos
- Conta AWS criada
- VM EC2 t2.micro rodando
- Arquivo de chave .pem baixado
- PuTTY instalado

## 🔑 Configuração da Chave SSH

### 1. Converter .pem para .ppk
```bash
# Abrir puttygen.exe
# Load → selecionar arquivo .pem
# Save private key → bot-dyguetto-key.ppk
```

### 2. Conectar via PuTTY
- Host: ec2-XX-XX-XX-XX.compute-1.amazonaws.com
- Port: 22
- SSH → Auth → Credentials → Browse → .ppk

## 🖥️ Configuração da VM

### 1. Atualizar sistema
```bash
sudo yum update -y
```

### 2. Instalar Node.js 18
```bash
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
node --version
npm --version
```

### 3. Instalar PM2
```bash
sudo npm install -g pm2
```

### 4. Criar diretório do bot
```bash
mkdir ~/bot-discord
cd ~/bot-discord
```

## 📁 Upload dos Arquivos

### Opção 1: Via SCP (recomendado)
```bash
# No seu computador local (PowerShell)
scp -i "bot-dyguetto-key.pem" -r "C:\Users\User\Desktop\bot dyguetto v2\*" ec2-user@ec2-XX-XX-XX-XX.compute-1.amazonaws.com:~/bot-discord/
```

### Opção 2: Via Git
```bash
# Na VM
git clone https://github.com/seu-usuario/seu-repositorio.git
# ou fazer upload manual via PuTTY
```

## ⚙️ Configuração do Bot

### 1. Instalar dependências
```bash
cd ~/bot-discord
npm install
```

### 2. Configurar variáveis de ambiente
```bash
nano .env
# Adicionar seu TOKEN do Discord
```

### 3. Testar o bot
```bash
node index.js
```

## 🚀 Deploy com PM2

### 1. Criar arquivo de configuração PM2
```bash
nano ecosystem.config.js
```

Conteúdo:
```javascript
module.exports = {
  apps: [{
    name: 'bot-dyguetto',
    script: 'index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    }
  }]
};
```

### 2. Iniciar com PM2
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 3. Comandos úteis PM2
```bash
pm2 status          # Ver status
pm2 logs bot-dyguetto  # Ver logs
pm2 restart bot-dyguetto  # Reiniciar
pm2 stop bot-dyguetto   # Parar
```

## 🔒 Configuração de Segurança

### 1. Configurar Security Group
- Porta 22 (SSH) - apenas seu IP
- Porta 80/443 (HTTP/HTTPS) - se necessário

### 2. Firewall local
```bash
sudo yum install -y firewalld
sudo systemctl start firewalld
sudo systemctl enable firewalld
```

## 📊 Monitoramento

### 1. Ver logs em tempo real
```bash
pm2 logs bot-dyguetto --lines 100
```

### 2. Ver uso de recursos
```bash
pm2 monit
```

### 3. Ver status do sistema
```bash
htop
df -h
free -h
```

## 🆘 Troubleshooting

### Bot não inicia
```bash
pm2 logs bot-dyguetto
node index.js  # Testar diretamente
```

### Erro de permissão
```bash
chmod 600 bot-dyguetto-key.pem
```

### Reiniciar VM
```bash
sudo reboot
```

## 💰 Custos AWS Free Tier
- **EC2 t2.micro:** 750 horas/mês (gratuito)
- **Storage EBS:** 30GB (gratuito)
- **Transferência:** 15GB/mês (gratuito)
- **Após 12 meses:** ~$8-15/mês

## 🎯 Próximos Passos
1. Criar conta AWS
2. Lançar instância EC2
3. Conectar via PuTTY
4. Seguir este guia passo a passo
5. Testar o bot
6. Configurar PM2 para produção

---
**💡 Dica:** Mantenha este arquivo salvo para referência futura! 