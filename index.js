const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionFlagsBits, StringSelectMenuBuilder, MessageFlags } = require('discord.js');
require('dotenv').config();

// Importar sistema de hierarquia
const { updateHierarchy } = require('./hierarchy');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.DirectMessages
    ]
});

// Comandos slash
const commands = [
    {
        name: 'rankingrecrutamentos',
        description: 'Ver ranking de recrutamentos da gang',
        defaultMemberPermissions: PermissionFlagsBits.ManageGuild
    },
    {
        name: 'debugrecruiter',
        description: 'Debug da role de recrutador',
        defaultMemberPermissions: PermissionFlagsBits.ManageGuild
    }
];

// Configurações do bot
const config = {
    guildId: process.env.GUILD_ID,
    registerChannelId: process.env.REGISTER_CHANNEL_ID,
    approvalChannelId: process.env.APPROVAL_CHANNEL_ID,
    rulesChannelId: process.env.RULES_CHANNEL_ID,
    memberRoleId: process.env.MEMBER_ROLE_ID,
    memberCategoryId: process.env.MEMBER_CATEGORY_ID,
            // Canal de hierarquia
            hierarchyChannelId: '1283942306826944574',
            // Canal de logs de registro
    logsChannelId: '1404576620387369031',
    // ID da role de recrutador
    recruiterRoleId: process.env.RECRUITER_ROLE_ID || '1405227576292544513',
    // Canal do ranking de recrutamentos
    rankingChannelId: '1405231294358487151',
    // Canal de solicitação de setagem
    setagemChannelId: '1405229182044213399'
};

// Log das configurações carregadas
console.log('🔧 Configurações carregadas:');
console.log(`   Guild ID: ${config.guildId}`);
console.log(`   Recruiter Role ID: ${config.recruiterRoleId}`);
console.log(`   Tipo da Recruiter Role ID: ${typeof config.recruiterRoleId}`);
console.log(`   Canal de Registro: ${config.registerChannelId}`);
console.log(`   Canal de Aprovação: ${config.approvalChannelId}`);
console.log(`   Canal de Logs: ${config.logsChannelId}`);
console.log(`   Canal de Setagem: ${config.setagemChannelId}`);
console.log(`   Role de Membro: ${config.memberRoleId}`);
console.log(`   Canal de Regras: ${config.rulesChannelId}`);

// Embed fixa para o canal de registro
const createRegisterEmbed = () => {
    return new EmbedBuilder()
        .setColor(0xFF6B35) // Cor laranja
        .setTitle('🎯 **REGISTRO - DYGUETTO GANG** 🎯')
        .setDescription('Bem-vindo ao servidor Dyguetto Gang!\n\nPara se registrar e ter acesso ao servidor, clique no botão **Registrar** abaixo.')
        .setThumbnail('attachment://dyguetto.png')
        .addFields(
            { name: '📋 **Informações Necessárias:**', value: '• ID da PLF (GTA RP)\n• Nome completo\n• Quem te recrutou', inline: false },
            { name: '✅ **Após o Registro:**', value: '• Seu registro será analisado pela staff\n• Você receberá uma DM quando for aprovado\n• Terá acesso ao canal de regras e demais canais', inline: false },
            { name: '⚠️ **Importante:**', value: '• Forneça informações verdadeiras\n• Aguarde a aprovação da staff\n• Respeite as regras do servidor', inline: false }
        )
        .setFooter({ text: 'Dyguetto Gang - Sistema de Registro | Desenvolvido por Kleito Dyguetto', iconURL: client.user?.displayAvatarURL() })
        .setTimestamp();
};

// Botão de registro
const createRegisterButton = () => {
    return new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('register_button')
                .setLabel('📝 REGISTRAR')
                .setStyle(ButtonStyle.Danger)
                .setEmoji('📝')
        );
};

// Embed fixa para o canal de setagem
const createSetagemEmbed = () => {
    return new EmbedBuilder()
        .setColor(0x9B59B6) // Cor roxa
        .setTitle('🎮 **SOLICITAÇÃO DE SETAGEM IN-GAME** 🎮')
        .setDescription('Para solicitar sua setagem in-game no servidor Dyguetto Gang, clique no botão **Solicitar Setagem** abaixo.')
        .setThumbnail('attachment://dyguetto.png')
        .addFields(
            { name: '📋 **Informações Necessárias:**', value: '• ID in-game (GTA RP)\n• Quem te recrutou', inline: false },
            { name: '✅ **Após a Solicitação:**', value: '• Sua solicitação será enviada para todos os recrutadores\n• Um recrutador entrará em contato com você\n• A setagem será realizada in-game', inline: false },
            { name: '⚠️ **Importante:**', value: '• Forneça informações verdadeiras\n• Aguarde o contato de um recrutador\n• Esteja online no jogo para receber a setagem', inline: false }
        )
        .setFooter({ text: 'Dyguetto Gang - Sistema de Setagem | Desenvolvido por Kleito Dyguetto', iconURL: client.user?.displayAvatarURL() })
        .setTimestamp();
};

// Botão de setagem
const createSetagemButton = () => {
    return new ActionRowBuilder()
        .addComponents(
            new ButtonBuilder()
                .setCustomId('setagem_button')
                .setLabel('🎮 SOLICITAR SETAGEM')
                .setStyle(ButtonStyle.Primary)
                .setEmoji('🎮')
        );
};

// Modal de registro
const createRegisterModal = () => {
    const modal = new ModalBuilder()
        .setCustomId('register_modal')
        .setTitle('Registro - Dyguetto Gang');

            const idInput = new TextInputBuilder()
            .setCustomId('plf_id')
            .setLabel('ID da PLF (GTA RP)')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('Ex: 123456')
            .setRequired(true)
            .setMinLength(1)
            .setMaxLength(6);

    const nameInput = new TextInputBuilder()
        .setCustomId('full_name')
        .setLabel('Nickname')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Ex: Kleito Dyguetto')
        .setRequired(true)
        .setMinLength(3)
        .setMaxLength(50);

    const firstActionRow = new ActionRowBuilder().addComponents(idInput);
    const secondActionRow = new ActionRowBuilder().addComponents(nameInput);

    return {
        modal: modal.addComponents(firstActionRow, secondActionRow),
        fields: { idInput, nameInput }
    };
};

// Modal de setagem
const createSetagemModal = () => {
    const modal = new ModalBuilder()
        .setCustomId('setagem_modal')
        .setTitle('Solicitação de Setagem - Dyguetto Gang');

    const idInput = new TextInputBuilder()
        .setCustomId('game_id')
        .setLabel('ID in-game (GTA RP)')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Ex: 123456')
        .setRequired(true)
        .setMinLength(1)
        .setMaxLength(6);

    const recruiterInput = new TextInputBuilder()
        .setCustomId('recruiter_id')
        .setLabel('ID do Discord de quem te recrutou')
        .setStyle(TextInputStyle.Short)
        .setPlaceholder('Ex: 123456789012345678')
        .setRequired(true)
        .setMinLength(17)
        .setMaxLength(20);

    const firstActionRow = new ActionRowBuilder().addComponents(idInput);
    const secondActionRow = new ActionRowBuilder().addComponents(recruiterInput);

    return {
        modal: modal.addComponents(firstActionRow, secondActionRow),
        fields: { idInput, recruiterInput }
    };
};

// Função para enviar embed de aprovação
const sendApprovalEmbed = async (interaction, userData) => {
    try {
        console.log('🔍 Iniciando sendApprovalEmbed...');
        console.log('🔍 Config guildId:', config.guildId);
        console.log('🔍 Config approvalChannelId:', config.approvalChannelId);
        
        const guild = client.guilds.cache.get(config.guildId);
        if (!guild) {
            console.error('❌ Guild não encontrado no cache!');
            return;
        }
        console.log('✅ Guild encontrado:', guild.name);
        
        const approvalChannel = guild.channels.cache.get(config.approvalChannelId);
        if (!approvalChannel) {
            console.error('❌ Canal de aprovação não encontrado!');
            console.error('❌ Canais disponíveis:', guild.channels.cache.map(c => `${c.name} (${c.id})`).slice(0, 10));
            return;
        }
        console.log('✅ Canal de aprovação encontrado:', approvalChannel.name);

        const approvalEmbed = new EmbedBuilder()
            .setColor(0x00FF00)
            .setTitle('🆕 **NOVO REGISTRO PENDENTE** 🆕')
            .setDescription(`Um novo usuário solicitou registro no servidor.`)
            .addFields(
                { name: '👤 **Usuário:**', value: `<@${interaction.user.id}>`, inline: true },
                { name: '🆔 **ID PLF:**', value: userData.plfId, inline: true },
                { name: '📛 **Nome:**', value: userData.fullName, inline: true },
                { name: '🎯 **Recrutado por:**', value: `<@${userData.recruiterId}>`, inline: true },
                { name: '⏰ **Data/Hora:**', value: new Date().toLocaleString('pt-BR'), inline: false }
            )
            .setThumbnail(interaction.user.displayAvatarURL())
            .setFooter({ text: 'Clique nos botões abaixo para aprovar ou rejeitar | Desenvolvido por Kleito Dyguetto', iconURL: client.user.displayAvatarURL() })
            .setTimestamp();

        const approvalButtons = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`approve_${interaction.user.id}`)
                    .setLabel('✅ APROVAR')
                    .setStyle(ButtonStyle.Success),
                new ButtonBuilder()
                    .setCustomId(`reject_${interaction.user.id}`)
                    .setLabel('❌ REJEITAR')
                    .setStyle(ButtonStyle.Danger)
            );

        console.log('🔍 Enviando embed de aprovação...');
        await approvalChannel.send({
            embeds: [approvalEmbed],
            components: [approvalButtons]
        });
        console.log('✅ Embed de aprovação enviado com sucesso!');
        
    } catch (error) {
        console.error('❌ Erro em sendApprovalEmbed:', error);
        console.error('❌ Stack trace:', error.stack);
        throw error; // Re-throw para ser tratado no handler principal
    }
};

// Função para aprovar usuário
const approveUser = async (interaction, userId) => {
    try {
        console.log(`🔍 Iniciando aprovação do usuário: ${userId}`);
        
        const guild = client.guilds.cache.get(config.guildId);
        const member = await guild.members.fetch(userId);
        const memberRole = guild.roles.cache.get(config.memberRoleId);

        if (!memberRole) {
            console.error('Cargo de membro não encontrado!');
            return false;
        }

        // Aplicar cargo
        await member.roles.add(memberRole);
        console.log(`✅ Cargo aplicado para ${member.user.tag}`);

        // Mudar nickname para NOME | ID
        const userData = getUserData(userId);
        console.log(`🔍 UserData obtido para aprovação:`, userData);
        
        if (userData) {
            const newNickname = `${userData.fullName} | ${userData.plfId}`;
            await member.setNickname(newNickname);
            console.log(`✅ Nickname alterado para: ${newNickname}`);
        } else {
            console.error(`❌ UserData não encontrado para usuário ${userId}!`);
            console.error(`❌ Tamanho atual do userDataStore:`, userDataStore.size);
            console.error(`❌ Chaves no userDataStore:`, Array.from(userDataStore.keys()));
            return false;
        }

        // Enviar DM de confirmação
        const dmEmbed = new EmbedBuilder()
            .setColor(0x00FF00)
            .setTitle('🎉 **REGISTRO APROVADO!** 🎉')
            .setDescription('Parabéns! Seu registro foi aprovado pela staff do servidor Dyguetto Gang.')
            .addFields(
                { name: '✅ **Status:**', value: 'Registro aprovado com sucesso!', inline: false },
                { name: '🎯 **Próximos passos:**', value: `Clique no link abaixo para acessar o canal de regras:\n<#${config.rulesChannelId}>`, inline: false },
                { name: '🔐 **Acesso:**', value: 'Você agora tem acesso aos canais do servidor.', inline: false }
            )
            .setFooter({ text: 'Bem-vindo à Dyguetto Gang! | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
            .setTimestamp();

        await member.send({ embeds: [dmEmbed] });
        console.log(`✅ DM de confirmação enviada para ${member.user.tag}`);

        // Enviar log de aprovação
        console.log(`🔍 Enviando log de aprovação com userData:`, userData);
        await sendApprovalLog(interaction, userData, member);

        // Atualizar ranking após aprovação
        setTimeout(async () => {
            try {
                console.log(`🔄 Atualizando ranking após aprovação...`);
                await updateRankingEmbed();
            } catch (error) {
                console.error('❌ Erro ao atualizar ranking após aprovação:', error);
            }
        }, 2000);

        return true;
    } catch (error) {
        console.error('Erro ao aprovar usuário:', error);
        console.error('Stack trace:', error.stack);
        return false;
    }
};

// Função para enviar log de aprovação
const sendApprovalLog = async (interaction, userData, member) => {
    try {
        const guild = client.guilds.cache.get(config.guildId);
        const logsChannel = guild.channels.cache.get(config.logsChannelId);
        
        if (!logsChannel) {
            console.error('❌ Canal de logs não encontrado!');
            return;
        }

        const logEmbed = new EmbedBuilder()
            .setColor(0x00FF00)
            .setTitle('✅ **REGISTRO APROVADO** ✅')
            .setDescription(`Um novo membro foi aprovado e adicionado ao servidor.`)
            .addFields(
                { name: '👤 **Membro:**', value: `<@${member.id}> (${member.user.tag})`, inline: true },
                { name: '🆔 **ID PLF:**', value: userData.plfId, inline: true },
                { name: '📛 **Nome:**', value: userData.fullName, inline: true },
                { name: '🎯 **Recrutado por:**', value: `<@${userData.recruiterId}>`, inline: true },
                { name: '👮 **Aprovado por:**', value: `<@${interaction.user.id}> (${interaction.user.tag})`, inline: true },
                { name: '⏰ **Data/Hora:**', value: new Date().toLocaleString('pt-BR'), inline: true },
                { name: '🔐 **Cargo Aplicado:**', value: `<@&${config.memberRoleId}>`, inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: 'Dyguetto Gang - Sistema de Logs | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
            .setTimestamp();

        await logsChannel.send({ embeds: [logEmbed] });
        console.log(`✅ Log de aprovação enviado para ${member.user.tag}`);
        
    } catch (error) {
        console.error('❌ Erro ao enviar log de aprovação:', error);
    }
};

// Função para enviar log de rejeição
const sendRejectionLog = async (interaction, userData, member) => {
    try {
        const guild = client.guilds.cache.get(config.guildId);
        const logsChannel = guild.channels.cache.get(config.logsChannelId);
        
        if (!logsChannel) {
            console.error('❌ Canal de logs não encontrado!');
            return;
        }

        const logEmbed = new EmbedBuilder()
            .setColor(0xFF0000)
            .setTitle('❌ **REGISTRO REJEITADO** ❌')
            .setDescription(`Um registro foi rejeitado pela staff.`)
            .addFields(
                { name: '👤 **Usuário:**', value: `<@${member.id}> (${member.user.tag})`, inline: true },
                { name: '🆔 **ID PLF:**', value: userData.plfId, inline: true },
                { name: '📛 **Nome:**', value: userData.fullName, inline: true },
                { name: '🎯 **Recrutado por:**', value: `<@${userData.recruiterId}>`, inline: true },
                { name: '👮 **Rejeitado por:**', value: `<@${interaction.user.id}> (${interaction.user.tag})`, inline: true },
                { name: '⏰ **Data/Hora:**', value: new Date().toLocaleString('pt-BR'), inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: 'Dyguetto Gang - Sistema de Logs | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
            .setTimestamp();

        await logsChannel.send({ embeds: [logEmbed] });
        console.log(`✅ Log de rejeição enviado para ${member.user.tag}`);
        
    } catch (error) {
        console.error('❌ Erro ao enviar log de rejeição:', error);
    }
};

// Função para enviar log de registro enviado
const sendRegistrationLog = async (interaction, userData) => {
    try {
        console.log('🔍 Iniciando sendRegistrationLog...');
        console.log('🔍 Config guildId:', config.guildId);
        console.log('🔍 Config logsChannelId:', config.logsChannelId);
        
        const guild = client.guilds.cache.get(config.guildId);
        if (!guild) {
            console.error('❌ Guild não encontrado no cache!');
            return;
        }
        console.log('✅ Guild encontrado:', guild.name);
        
        const logsChannel = guild.channels.cache.get(config.logsChannelId);
        if (!logsChannel) {
            console.error('❌ Canal de logs não encontrado!');
            console.error('❌ Canais disponíveis:', guild.channels.cache.map(c => `${c.name} (${c.id})`).slice(0, 10));
            return;
        }
        console.log('✅ Canal de logs encontrado:', logsChannel.name);
        
        const logEmbed = new EmbedBuilder()
            .setColor(0x0099FF)
            .setTitle('📝 **NOVO REGISTRO ENVIADO** 📝')
            .setDescription(`Um novo usuário enviou um registro para aprovação.`)
            .addFields(
                { name: '👤 **Usuário:**', value: `<@${interaction.user.id}> (${interaction.user.tag})`, inline: true },
                { name: '🆔 **ID PLF:**', value: userData.plfId, inline: true },
                { name: '📛 **Nome:**', value: userData.fullName, inline: true },
                { name: '🎯 **Recrutado por:**', value: `<@${userData.recruiterId}>`, inline: true },
                { name: '⏰ **Data/Hora:**', value: new Date().toLocaleString('pt-BR'), inline: true },
                { name: '📋 **Status:**', value: '⏳ **Aguardando Aprovação**', inline: true }
            )
            .setThumbnail(interaction.user.displayAvatarURL())
            .setFooter({ text: 'Dyguetto Gang - Sistema de Logs | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
            .setTimestamp();

        console.log('🔍 Enviando log de registro...');
        await logsChannel.send({ embeds: [logEmbed] });
        console.log(`✅ Log de registro enviado para ${interaction.user.tag}`);
        
    } catch (error) {
        console.error('❌ Erro ao enviar log de registro:', error);
        console.error('❌ Stack trace:', error.stack);
        throw error; // Re-throw para ser tratado no handler principal
    }
};

// Função para enviar solicitação de setagem para todos os recrutadores
const sendSetagemToRecruiters = async (interaction, setagemData) => {
    try {
        const guild = client.guilds.cache.get(config.guildId);
        const recruiterRole = guild.roles.cache.get(config.recruiterRoleId);
        
        if (!recruiterRole) {
            console.error('❌ Role de recrutador não encontrada para envio de setagem!');
            return false;
        }

        // Buscar membros da role de recrutador
        const recruiters = recruiterRole.members;
        console.log(`🔍 Enviando solicitação de setagem para ${recruiters.size} recrutadores`);

        if (recruiters.size === 0) {
            console.error('❌ Nenhum recrutador encontrado para enviar solicitação de setagem!');
            return false;
        }

        // Criar embed de solicitação de setagem
        const setagemEmbed = new EmbedBuilder()
            .setColor(0x9B59B6)
            .setTitle('🎮 **NOVA SOLICITAÇÃO DE SETAGEM** 🎮')
            .setDescription(`Um usuário solicitou setagem in-game no servidor Dyguetto Gang.`)
            .addFields(
                { name: '👤 **Usuário:**', value: `<@${interaction.user.id}> (${interaction.user.tag})`, inline: true },
                { name: '🆔 **ID in-game:**', value: setagemData.gameId, inline: true },
                { name: '🎯 **Recrutado por:**', value: `<@${setagemData.recruiterId}>`, inline: true },
                { name: '⏰ **Data/Hora:**', value: new Date().toLocaleString('pt-BR'), inline: true },
                { name: '📋 **Ação necessária:**', value: 'Entre em contato com o usuário para realizar a setagem in-game.', inline: false }
            )
            .setThumbnail(interaction.user.displayAvatarURL())
            .setFooter({ text: 'Dyguetto Gang - Sistema de Setagem | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
            .setTimestamp();

        // Enviar DM para cada recrutador
        let sentCount = 0;
        for (const [recruiterId, recruiter] of recruiters) {
            try {
                await recruiter.send({ embeds: [setagemEmbed] });
                sentCount++;
                console.log(`✅ DM enviada para recrutador: ${recruiter.user.tag}`);
            } catch (dmError) {
                console.error(`❌ Erro ao enviar DM para ${recruiter.user.tag}:`, dmError);
            }
        }

        console.log(`✅ Solicitação de setagem enviada para ${sentCount}/${recruiters.size} recrutadores`);
        return sentCount > 0;
    } catch (error) {
        console.error('❌ Erro ao enviar solicitação de setagem para recrutadores:', error);
        return false;
    }
};

// Armazenamento temporário de dados (em produção, use um banco de dados)
const userDataStore = new Map();
// Sistema de bloqueio para evitar registros duplicados
const processingUsers = new Set();

// Sistema de persistência de dados
const fs = require('fs');
const path = require('path');
const DATA_FILE = path.join(__dirname, 'userdata.json');

// Função para salvar dados em arquivo
const saveUserDataToFile = () => {
    try {
        const data = Object.fromEntries(userDataStore);
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        console.log('💾 Dados salvos em arquivo com sucesso');
    } catch (error) {
        console.error('❌ Erro ao salvar dados em arquivo:', error);
    }
};

// Função para carregar dados do arquivo
const loadUserDataFromFile = () => {
    try {
        if (fs.existsSync(DATA_FILE)) {
            const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
            userDataStore.clear();
            Object.entries(data).forEach(([key, value]) => {
                userDataStore.set(key, value);
            });
            console.log(`💾 Dados carregados do arquivo: ${userDataStore.size} registros`);
        } else {
            console.log('📁 Arquivo de dados não encontrado, iniciando com store vazio');
        }
    } catch (error) {
        console.error('❌ Erro ao carregar dados do arquivo:', error);
        console.log('🔄 Iniciando com store vazio devido ao erro');
    }
};

// Carregar dados salvos ao iniciar
loadUserDataFromFile();

// Função para criar menu de seleção de recrutadores
const createRecruiterSelectMenu = async (guild) => {
    try {
        console.log(`🔍 Tentando criar menu de recrutadores para guild: ${guild.name}`);
        console.log(`🔍 ID da role configurada: ${config.recruiterRoleId}`);
        console.log(`🔍 Tipo da role configurada: ${typeof config.recruiterRoleId}`);
        console.log(`🔍 Guild ID: ${guild.id}`);
        
        // Verificar se o guild tem a role no cache primeiro
        let recruiterRole = guild.roles.cache.get(config.recruiterRoleId);
        console.log(`🔍 Role no cache: ${recruiterRole ? recruiterRole.name : 'NÃO ENCONTRADA'}`);
        
        if (!recruiterRole) {
            console.log(`🔍 Role não encontrada no cache, tentando fetch...`);
            // Se não estiver no cache, tentar buscar
            try {
                recruiterRole = await guild.roles.fetch(config.recruiterRoleId);
                console.log(`🔍 Fetch realizado, role: ${recruiterRole ? recruiterRole.name : 'NÃO ENCONTRADA'}`);
            } catch (fetchError) {
                console.error(`❌ Erro ao fazer fetch da role:`, fetchError);
                console.error(`❌ Detalhes do erro:`, fetchError.message);
                return null;
            }
        }
        
        if (!recruiterRole) {
            console.error(`❌ Role de recrutador não encontrada! ID configurado: ${config.recruiterRoleId}`);
            console.error(`❌ Roles disponíveis no guild (primeiras 10):`, guild.roles.cache.map(r => `${r.name} (${r.id})`).slice(0, 10));
            console.error(`❌ Total de roles no guild: ${guild.roles.cache.size}`);
            return null;
        }

        console.log(`✅ Role encontrada: ${recruiterRole.name} (${recruiterRole.id})`);
        console.log(`🔍 Membros da role: ${recruiterRole.members.size}`);
        console.log(`🔍 Posição da role: ${recruiterRole.position}`);
        console.log(`🔍 Posição da role do bot: ${guild.members.me.roles.highest.position}`);

        // Verificar se a role tem membros
        if (recruiterRole.members.size === 0) {
            console.log('🔍 Role não tem membros no cache, tentando buscar membros...');
            
            try {
                // Forçar o carregamento dos membros do servidor
                console.log(`🔍 Membros no cache antes do fetch: ${guild.members.cache.size}`);
                await guild.members.fetch();
                console.log(`🔍 Membros do servidor carregados: ${guild.members.cache.size}`);
                
                // Verificar novamente se a role tem membros
                console.log(`🔍 Membros da role após fetch: ${recruiterRole.members.size}`);
                
                if (recruiterRole.members.size === 0) {
                    console.error('❌ Role de recrutador não possui membros mesmo após carregamento!');
                    console.error('❌ Isso pode acontecer se:');
                    console.error('   - A role não tem membros atribuídos');
                    console.error('   - O bot não tem permissão para ver membros da role');
                    console.error('   - A role está acima da role do bot na hierarquia');
                    
                    // Tentar buscar membros diretamente da role
                    try {
                        console.log('🔍 Tentando buscar membros diretamente da role...');
                        const roleMembers = await guild.members.fetch();
                        const membersWithRole = roleMembers.filter(member => 
                            member.roles.cache.has(config.recruiterRoleId)
                        );
                        console.log(`🔍 Membros encontrados com a role (método alternativo): ${membersWithRole.size}`);
                        
                        if (membersWithRole.size > 0) {
                            console.log('✅ Encontrados membros com método alternativo!');
                            const memberList = membersWithRole.map(m => `${m.user.username}#${m.user.discriminator || 'N/A'} (${m.user.id})`);
                            console.log(`🔍 Lista de membros:`, memberList);
                            
                            const recruiters = membersWithRole.map(member => ({
                                label: member.nickname || member.user.username,
                                value: member.user.id,
                                description: `Recrutador: ${member.nickname || member.user.username}`
                            }));
                            
                            const selectMenu = new StringSelectMenuBuilder()
                                .setCustomId('recruiter_select')
                                .setPlaceholder('Selecione quem te recrutou')
                                .setMinValues(1)
                                .setMaxValues(1)
                                .addOptions(recruiters);
                            
                            const actionRow = new ActionRowBuilder().addComponents(selectMenu);
                            console.log(`✅ Menu de recrutadores criado com método alternativo: ${recruiters.length} opções!`);
                            return actionRow;
                        }
                    } catch (altError) {
                        console.error('❌ Erro no método alternativo:', altError);
                    }
                    
                    console.error('❌ Nenhum método conseguiu encontrar membros da role!');
                    return null;
                }
            } catch (fetchError) {
                console.error('❌ Erro ao carregar membros do servidor:', fetchError);
                return null;
            }
        }

        // Se chegou aqui, a role tem membros
        console.log(`✅ Role tem ${recruiterRole.members.size} membros`);
        
        // Criar lista de recrutadores
        const recruiters = recruiterRole.members.map(member => ({
            label: member.nickname || member.user.username,
            value: member.user.id,
            description: `Recrutador: ${member.nickname || member.user.username}`
        }));

        console.log(`🔍 Lista de recrutadores criada:`, recruiters.map(r => `${r.label} (${r.value})`));

        // Criar menu de seleção
        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId('recruiter_select')
            .setPlaceholder('Selecione quem te recrutou')
            .setMinValues(1)
            .setMaxValues(1)
            .addOptions(recruiters);

        const actionRow = new ActionRowBuilder().addComponents(selectMenu);
        
        console.log(`✅ Menu de recrutadores criado com sucesso: ${recruiters.length} opções!`);
        return actionRow;
        
    } catch (error) {
        console.error('❌ Erro ao criar menu de recrutadores:', error);
        console.error('❌ Stack trace:', error.stack);
        console.error('❌ Tipo do erro:', error.constructor.name);
        return null;
    }
};

const getUserData = (userId) => {
    const data = userDataStore.get(userId);
    console.log(`🔍 getUserData(${userId}):`, data);
    console.log(`🔍 Tamanho atual do userDataStore:`, userDataStore.size);
    console.log(`🔍 Chaves no userDataStore:`, Array.from(userDataStore.keys()));
    return data;
};

const setUserData = (userId, data) => {
    console.log(`🔍 setUserData(${userId}):`, data);
    console.log(`🔍 Tamanho do userDataStore antes:`, userDataStore.size);
    userDataStore.set(userId, data);
    console.log(`🔍 Tamanho do userDataStore depois:`, userDataStore.size);
    console.log(`🔍 Dados confirmados no store:`, userDataStore.get(userId));
    
    // Salvar dados automaticamente no arquivo
    saveUserDataToFile();
};

const isUserProcessing = (userId) => {
    return processingUsers.has(userId);
};

const setUserProcessing = (userId, processing) => {
    if (processing) {
        processingUsers.add(userId);
    } else {
        processingUsers.delete(userId);
    }
};

// Função para buscar ranking de recrutamentos (CORREÇÃO IMPLEMENTADA)
// Busca por menções de usuário em mensagens de "REGISTRO APROVADO"
// Verifica se o usuário mencionado tem a role de recrutador
// Conta 1 vez por mensagem onde o recrutador aparece (pode aparecer em múltiplas mensagens)
const getRecruitmentRanking = async (guild) => {
    try {
        console.log('🔍 Iniciando busca do ranking de recrutamentos...');
        const logsChannel = guild.channels.cache.get(config.logsChannelId);
        if (!logsChannel) {
            console.error('❌ Canal de logs não encontrado!');
            return null;
        }

        console.log(`✅ Canal de logs encontrado: ${logsChannel.name} (${logsChannel.id})`);

        // Buscar mensagens para ranking (CORREÇÃO: busca por menções de usuário)
        console.log('🔄 Buscando mensagens para ranking (correção implementada)...');
        
        let allMessages;
        try {
            // Primeiro, tentar buscar todas as mensagens de uma vez (máximo 100)
            allMessages = await logsChannel.messages.fetch({ limit: 100 });
            console.log(`📦 Busca inicial: ${allMessages.size} mensagens encontradas`);
            
            // Se encontramos 100 mensagens, continuar buscando em lotes
            if (allMessages.size === 100) {
                console.log('🔄 Continuando busca em lotes para mensagens mais antigas...');
                
                let lastMessageId = allMessages.last().id;
                let batchCount = 1;
                const maxBatches = 20; // Aumentar para 20 lotes = 2000 mensagens
                
                for (let batch = 1; batch <= maxBatches; batch++) {
                    try {
                        const nextBatch = await logsChannel.messages.fetch({ 
                            limit: 100, 
                            before: lastMessageId 
                        });
                        
                        console.log(`📦 Lote ${batch + 1}: ${nextBatch.size} mensagens encontradas`);
                        
                        if (nextBatch.size === 0) {
                            console.log('✅ Chegamos ao final das mensagens disponíveis');
                            break;
                        }
                        
                        // Adicionar mensagens ao Map (evita duplicatas)
                        nextBatch.forEach((msg, id) => {
                            if (!allMessages.has(id)) {
                                allMessages.set(id, msg);
                            }
                        });
                        
                        // Atualizar ID da última mensagem para o próximo lote
                        lastMessageId = nextBatch.last().id;
                        
                        // Se não temos 100 mensagens, chegamos ao final
                        if (nextBatch.size < 100) {
                            console.log('✅ Chegamos ao final das mensagens disponíveis');
                            break;
                        }
                        
                        // Pequena pausa para não sobrecarregar a API
                        await new Promise(resolve => setTimeout(resolve, 200));
                        batchCount++;
                        
                    } catch (batchError) {
                        console.log(`⚠️ Erro ao buscar lote ${batch + 1}:`, batchError.message);
                        break;
                    }
                }
                
                console.log(`📊 Total de lotes processados: ${batchCount}`);
            }
            
            console.log(`📊 Total de mensagens coletadas: ${allMessages.size}`);
            
            // Log de algumas mensagens para debug
            if (allMessages.size > 0) {
                console.log('🔍 Primeiras mensagens encontradas:');
                Array.from(allMessages.values()).slice(0, 3).forEach((msg, index) => {
                    console.log(`  ${index + 1}. ${msg.author?.username || 'Unknown'} - ${msg.content?.substring(0, 50) || 'Sem conteúdo'}...`);
                });
            }
            
        } catch (fetchError) {
            console.error('❌ Erro ao buscar mensagens:', fetchError);
            return null;
        }

        // Filtrar mensagens de log de aprovação (CORREÇÃO: busca por menções)
        const approvalMessages = Array.from(allMessages.values()).filter(msg => {
            // Verificar se é uma mensagem do bot
            if (msg.author?.id !== client.user.id) {
                return false;
            }
            
            // Verificar se tem embeds
            if (!msg.embeds || msg.embeds.length === 0) {
                return false;
            }
            
            // Verificar se o título contém "REGISTRO APROVADO"
            const title = msg.embeds[0].title || '';
            const isApproval = title.includes('REGISTRO APROVADO');
            
            if (isApproval) {
                console.log(`✅ Mensagem de aprovação encontrada: ${title}`);
            }
            
            return isApproval;
        });

        console.log(`✅ Mensagens de registro aprovado encontradas: ${approvalMessages.length}`);

        // Contar recrutamentos por recrutador (CORREÇÃO: 1 vez por mensagem)
        const recruiterCounts = {};
        
        approvalMessages.forEach((msg, index) => {
            const embed = msg.embeds[0];
            console.log(`🔍 Analisando mensagem ${index + 1}: ${embed.title}`);
            
                    // CORREÇÃO: Procurar por menções de usuário em TODA a mensagem
        const messageContent = JSON.stringify(embed); // Converter embed para string para buscar menções
        console.log(`🔍 Conteúdo da mensagem ${index + 1}:`, messageContent.substring(0, 200) + '...');
        
        const mentionMatches = messageContent.match(/<@!?(\d+)>/g); // Encontrar TODAS as menções
            
            if (mentionMatches && mentionMatches.length > 0) {
                console.log(`🔍 Menções encontradas na mensagem: ${mentionMatches.join(', ')}`);
                
                // CORREÇÃO: Usar Set para contar apenas 1 vez por mensagem (evitar duplicatas na mesma mensagem)
                const uniqueMentionsInMessage = new Set();
                
                mentionMatches.forEach(mention => {
                    const mentionMatch = mention.match(/<@!?(\d+)>/);
                    if (mentionMatch) {
                        const recruiterId = mentionMatch[1];
                        
                        // CORREÇÃO: Contar apenas 1 vez por mensagem, não por recrutador no total
                        if (!uniqueMentionsInMessage.has(recruiterId)) {
                            uniqueMentionsInMessage.add(recruiterId);
                            console.log(`🔍 Verificando usuário mencionado: ${recruiterId}`);
                            
                            // Verificar se o usuário tem a role de recrutador
                            try {
                                console.log(`🔍 Verificando role para usuário ${recruiterId}:`);
                                console.log(`   - RECRUITER_ROLE_ID configurado: ${config.recruiterRoleId}`);
                                console.log(`   - Tipo da role ID: ${typeof config.recruiterRoleId}`);
                                
                                const recruiterMember = guild.members.cache.get(recruiterId);
                                if (recruiterMember) {
                                    console.log(`   - Membro encontrado: ${recruiterMember.user.username}`);
                                    console.log(`   - Roles do membro: ${recruiterMember.roles.cache.map(r => r.name).join(', ')}`);
                                    
                                    const hasRecruiterRole = recruiterMember.roles.cache.has(config.recruiterRoleId);
                                    console.log(`   - Tem role de recrutador: ${hasRecruiterRole}`);
                                    
                                    if (hasRecruiterRole) {
                                        console.log(`✅ Usuário ${recruiterId} tem role de recrutador!`);
                                        
                                        // CORREÇÃO: Contar 1 vez por mensagem (pode aparecer em múltiplas mensagens)
                                        recruiterCounts[recruiterId] = (recruiterCounts[recruiterId] || 0) + 1;
                                        console.log(`📊 Recrutador ${recruiterId} contado na mensagem ${index + 1} (total: ${recruiterCounts[recruiterId]})`);
                                    } else {
                                        console.log(`❌ Usuário ${recruiterId} NÃO tem role de recrutador`);
                                    }
                                } else {
                                    console.log(`⚠️ Membro ${recruiterId} não encontrado no servidor`);
                                }
                            } catch (memberError) {
                                console.log(`⚠️ Erro ao verificar membro ${recruiterId}:`, memberError.message);
                            }
                        } else {
                            console.log(`⚠️ Recrutador ${recruiterId} já foi contado nesta mensagem, pulando...`);
                        }
                    }
                });
            } else {
                console.log(`❌ Nenhuma menção de usuário encontrada na mensagem ${index + 1}`);
            }
        });

        console.log(`📊 Contadores finais:`, recruiterCounts);

        // Converter para array e ordenar (CORREÇÃO: count agora é o número real de mensagens)
        const ranking = Object.entries(recruiterCounts)
            .map(([recruiterId, count]) => {
                // Tentar buscar o nome do recrutador para exibição
                let displayName = recruiterId;
                let username = recruiterId;
                try {
                    const recruiterMember = guild.members.cache.get(recruiterId);
                    if (recruiterMember) {
                        // CORREÇÃO: Usar o nome real do usuário para exibição na embed
                        username = recruiterMember.user.username;
                        displayName = username;
                        console.log(`✅ Nome do recrutador ${recruiterId}: ${username} (display: ${displayName})`);
                    }
                } catch (error) {
                    console.log(`⚠️ Erro ao buscar membro ${recruiterId}:`, error.message);
                }
                
                const rankingEntry = { 
                    recruiter: displayName, 
                    recruiterId: recruiterId,
                    username: username,
                    count: count // CORREÇÃO: Usar o número real de mensagens onde foi mencionado
                };
                
                console.log(`📊 Entrada do ranking criada:`, rankingEntry);
                return rankingEntry;
            })
            .sort((a, b) => b.count - a.count);

        console.log(`🏆 Ranking final criado com ${ranking.length} recrutadores`);
        console.log(`📈 Histórico coberto: ${allMessages.size} mensagens analisadas`);
        console.log(`🎯 CORREÇÃO: Cada recrutador conta 1 vez por mensagem onde aparece`);
        return ranking;
        
    } catch (error) {
        console.error('❌ Erro ao buscar ranking de recrutamentos:', error);
        console.error('❌ Stack trace:', error.stack);
        return null;
    }
};

// Função para criar embed do ranking
const createRankingEmbed = async (guild) => {
    try {
        const ranking = await getRecruitmentRanking(guild);

    const embed = new EmbedBuilder()
        .setColor(0xFFD700)
            .setTitle('🏆 **TOP 10 RECRUTADORES** 🏆')
            .setDescription('Ranking dos melhores recrutadores da Dyguetto Gang')
            .setFooter({ text: 'Dyguetto Gang - Ranking Atualizado | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
        .setTimestamp();

        if (!ranking || ranking.length === 0) {
        embed.addFields({
                name: '📊 **Status:**',
                value: 'Nenhum recrutamento registrado ainda.',
            inline: false
        });
        } else {
            // Adicionar top 10 recrutadores
            console.log(`🔍 Criando embed com ${ranking.length} recrutadores:`, ranking);
            
                            ranking.slice(0, 10).forEach((recruiter, index) => {
                    const position = `${index + 1}`;
                    // Formatação simplificada: número - quantidade - menção clicável
                    const fieldName = `${position} - **${recruiter.count}** recrutamento(s)`;
                    const fieldValue = `<@${recruiter.recruiterId}>`;
                    
                    console.log(`📊 Adicionando campo ${index + 1}: ${fieldName} = ${fieldValue}`);
                    
                    embed.addFields({
                        name: fieldName,
                        value: fieldValue,
                        inline: true
                    });
                });
        }

        return embed;
    } catch (error) {
        console.error('❌ Erro ao criar embed do ranking:', error);
        return null;
    }
};

// Função para atualizar embed do ranking
const updateRankingEmbed = async () => {
    try {
        const guild = client.guilds.cache.get(config.guildId);
        if (!guild) {
            console.error('❌ Servidor não encontrado!');
            return;
        }

        const rankingChannel = guild.channels.cache.get(config.rankingChannelId);
        if (!rankingChannel) {
            console.error('❌ Canal de ranking não encontrado!');
            return;
        }

        // Buscar mensagem existente da embed ou criar nova
        let rankingMessage = null;
        const messages = await rankingChannel.messages.fetch({ limit: 50 });
        
        for (const [id, message] of messages) {
            if (message.author.id === client.user.id && 
                message.embeds.length > 0 && 
                message.embeds[0].title?.includes('TOP 10 RECRUTADORES')) {
                rankingMessage = message;
                break;
            }
        }

        const embed = await createRankingEmbed(guild);
        if (!embed) {
            console.error('❌ Erro ao criar embed do ranking');
            return;
        }

        if (rankingMessage) {
            await rankingMessage.edit({ embeds: [embed] });
            console.log('✅ Embed do ranking atualizada');
    } else {
            await rankingChannel.send({ embeds: [embed] });
            console.log('✅ Nova embed do ranking criada');
        }

    } catch (error) {
        console.error('❌ Erro ao atualizar embed do ranking:', error);
    }
};



// Eventos do bot
client.once('ready', async () => {
    console.log(`✅ Bot ${client.user.tag} está online!`);
    
    // Enviar embed fixa no canal de registro
    try {
        const guild = client.guilds.cache.get(config.guildId);
        const registerChannel = guild.channels.cache.get(config.registerChannelId);
        
        if (registerChannel) {
            // Limpar mensagens antigas
            const messages = await registerChannel.messages.fetch({ limit: 100 });
            await registerChannel.bulkDelete(messages);
            
            // Enviar nova embed
            await registerChannel.send({
                embeds: [createRegisterEmbed()],
                components: [createRegisterButton()],
                files: ['./dyguetto.png']
            });
            
            console.log('✅ Embed de registro enviada com sucesso!');
        } else {
            console.error('❌ Canal de registro não encontrado!');
        }
            } catch (error) {
            console.error('❌ Erro ao enviar embed de registro:', error);
        }

        // Criar embed inicial de hierarquia após 10 segundos do bot iniciar
        setTimeout(async () => {
            try {
                const guild = client.guilds.cache.get(config.guildId);
                if (guild) {
                    await updateHierarchy(client, guild);
                }
            } catch (error) {
                console.error('❌ Erro ao criar embed de hierarquia:', error);
            }
        }, 10000);

        // Criar embed inicial do ranking após 15 segundos do bot iniciar
        setTimeout(async () => {
            try {
                await updateRankingEmbed();
            } catch (error) {
                console.error('❌ Erro ao criar embed do ranking:', error);
            }
        }, 15000);

        // Criar embed inicial de setagem após 20 segundos do bot iniciar
        setTimeout(async () => {
            try {
                const guild = client.guilds.cache.get(config.guildId);
                const setagemChannel = guild.channels.cache.get(config.setagemChannelId);
                
                if (setagemChannel) {
                    // Limpar mensagens antigas
                    const messages = await setagemChannel.messages.fetch({ limit: 100 });
                    await setagemChannel.bulkDelete(messages);
                    
                    // Enviar nova embed
                    await setagemChannel.send({
                        embeds: [createSetagemEmbed()],
                        components: [createSetagemButton()],
                        files: ['./dyguetto.png']
                    });
                    
                    console.log('✅ Embed de setagem enviada com sucesso!');
                } else {
                    console.error('❌ Canal de setagem não encontrado!');
                }
            } catch (error) {
                console.error('❌ Erro ao enviar embed de setagem:', error);
            }
        }, 20000);
    });

// Interações com botões, modais e menus de seleção
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton() && !interaction.isModalSubmit() && !interaction.isStringSelectMenu()) return;

    if (interaction.isButton()) {
        if (interaction.customId === 'register_button') {
            const userId = interaction.user.id;
            
            // Verificar se o usuário já está sendo processado
            if (isUserProcessing(userId)) {
                await interaction.reply({ 
                    content: '❌ Você já está enviando um registro! Aguarde um momento.', 
                    flags: MessageFlags.Ephemeral 
                });
                return;
            }
            
            // Verificar se o usuário já tem um registro pendente
            const existingData = getUserData(userId);
            if (existingData) {
                await interaction.reply({ 
                    content: '❌ Você já possui um registro pendente! Aguarde a aprovação da staff.', 
                    flags: MessageFlags.Ephemeral 
                });
                return;
            }
            
            const { modal } = createRegisterModal();
            await interaction.showModal(modal);

        } else if (interaction.customId === 'setagem_button') {
            const userId = interaction.user.id;
            
            // Verificar se o usuário já está sendo processado
            if (isUserProcessing(userId)) {
                await interaction.reply({ 
                    content: '❌ Você já está enviando uma solicitação! Aguarde um momento.', 
                    flags: MessageFlags.Ephemeral 
                });
                return;
            }
            
            const { modal } = createSetagemModal();
            await interaction.showModal(modal);

        } else if (interaction.customId.startsWith('approve_')) {
            const userId = interaction.customId.split('_')[1];
            
            // Deferir a resposta imediatamente para evitar timeout
            await interaction.deferReply({ ephemeral: true });
            
            const success = await approveUser(interaction, userId);
            
            if (success) {
                // Limpar dados de registro após aprovação
                userDataStore.delete(userId);
                saveUserDataToFile(); // Salvar alterações no arquivo
                await interaction.editReply({ content: '✅ Usuário aprovado com sucesso!' });
                // Remover mensagem de aprovação
                await interaction.message.delete();
            } else {
                await interaction.editReply({ content: '❌ Erro ao aprovar usuário!' });
            }
        } else if (interaction.customId.startsWith('reject_')) {
            const userId = interaction.customId.split('_')[1];
            const userData = getUserData(userId);
            
            if (userData) {
                // Deferir a resposta imediatamente para evitar timeout
                await interaction.deferReply({ ephemeral: true });
                
                try {
                    const member = await interaction.guild.members.fetch(userId);
                    const dmEmbed = new EmbedBuilder()
                        .setColor(0xFF0000)
                        .setTitle('❌ **REGISTRO REJEITADO** ❌')
                        .setDescription('Infelizmente seu registro foi rejeitado pela staff.')
                        .addFields(
                            { name: '📝 **Motivo:**', value: 'Entre em contato com a staff para mais informações.', inline: false }
                        )
                        .setFooter({ text: 'Dyguetto Gang | Desenvolvido por Kleito Dyguetto', iconURL: interaction.guild.iconURL() })
                        .setTimestamp();
                    
                    await member.send({ embeds: [dmEmbed] });
                    
                    // Enviar log de rejeição
                    await sendRejectionLog(interaction, userData, member);
                    
                    // Limpar dados de registro após rejeição
                    userDataStore.delete(userId);
                    saveUserDataToFile(); // Salvar alterações no arquivo
                    await interaction.editReply({ content: '✅ Usuário rejeitado e notificado!' });
                    await interaction.message.delete();
                } catch (error) {
                    console.error('Erro ao rejeitar usuário:', error);
                    await interaction.editReply({ content: '❌ Erro ao rejeitar usuário!' });
                }
            }
        }
    }

    if (interaction.isModalSubmit() && interaction.customId === 'register_modal') {
        const userId = interaction.user.id;
        
        console.log(`🔍 Modal de registro submetido por: ${userId}`);
        console.log(`🔍 Tamanho do userDataStore antes do processamento:`, userDataStore.size);
        
        // Deferir a resposta imediatamente para evitar timeout
        await interaction.deferReply({ ephemeral: true });
        
        // Verificar se o usuário já está sendo processado
        if (isUserProcessing(userId)) {
            console.log(`❌ Usuário ${userId} já está sendo processado`);
            await interaction.editReply({ 
                content: '❌ Você já está enviando um registro! Aguarde um momento.'
            });
            return;
        }
        
        // Verificar se o usuário já tem um registro pendente
        const existingData = getUserData(userId);
        if (existingData) {
            console.log(`❌ Usuário ${userId} já possui registro pendente:`, existingData);
            await interaction.editReply({ 
                content: '❌ Você já possui um registro pendente! Aguarde a aprovação da staff.'
            });
            return;
        }

        // Marcar usuário como em processamento
        setUserProcessing(userId, true);
        console.log(`✅ Usuário ${userId} marcado como em processamento`);

        try {
            const plfId = interaction.fields.getTextInputValue('plf_id');
            const fullName = interaction.fields.getTextInputValue('full_name');

            console.log(`🔍 Dados do modal: plfId=${plfId}, fullName=${fullName}`);

            // Validar ID da PLF (apenas números, 1-6 caracteres)
            if (!/^\d{1,6}$/.test(plfId)) {
                console.log(`❌ ID da PLF inválido: ${plfId}`);
                await interaction.editReply({ 
                    content: '❌ ID da PLF inválido! Forneça apenas números (1-6 dígitos).'
                });
                return;
            }

            // Salvar dados temporários
            const userDataToSave = {
                plfId,
                fullName,
                timestamp: new Date()
            };
            
            console.log(`🔍 Salvando dados do usuário:`, userDataToSave);
            setUserData(userId, userDataToSave);
            
            // Verificar se os dados foram salvos corretamente
            const savedData = getUserData(userId);
            console.log(`🔍 Dados salvos confirmados:`, savedData);
            console.log(`🔍 Tamanho do userDataStore após salvar:`, userDataStore.size);

            // Criar menu de seleção de recrutadores
            const recruiterMenu = await createRecruiterSelectMenu(interaction.guild);
            if (!recruiterMenu) {
                console.log(`❌ Erro ao criar menu de recrutadores para usuário ${userId}`);
                await interaction.editReply({ 
                    content: '❌ Erro ao carregar lista de recrutadores! Entre em contato com a staff.'
                });
                return;
            }

            console.log(`✅ Menu de recrutadores criado com sucesso para usuário ${userId}`);

            // Mostrar menu de seleção
            await interaction.editReply({ 
                content: '📝 **Selecione quem te recrutou:**', 
                components: [recruiterMenu]
            });
            
            console.log(`✅ Resposta enviada com menu de recrutadores para usuário ${userId}`);
            
        } catch (error) {
            console.error(`❌ Erro ao processar registro para usuário ${userId}:`, error);
            await interaction.editReply({ 
                content: '❌ Erro ao processar seu registro! Tente novamente.'
            });
        } finally {
            // Sempre remover o bloqueio, mesmo se houver erro
            setUserProcessing(userId, false);
            console.log(`✅ Usuário ${userId} removido do processamento`);
        }
    }

    // Handler para modal de setagem
    if (interaction.isModalSubmit() && interaction.customId === 'setagem_modal') {
        const userId = interaction.user.id;
        
        // Deferir a resposta imediatamente para evitar timeout
        await interaction.deferReply({ ephemeral: true });
        
        // Verificar se o usuário já está sendo processado
        if (isUserProcessing(userId)) {
            await interaction.editReply({ 
                content: '❌ Você já está enviando uma solicitação! Aguarde um momento.'
            });
            return;
        }
        
        // Marcar usuário como em processamento
        setUserProcessing(userId, true);

        try {
            const gameId = interaction.fields.getTextInputValue('game_id');
            const recruiterId = interaction.fields.getTextInputValue('recruiter_id');
            
            // Validar ID in-game
            if (!/^\d{1,6}$/.test(gameId)) {
                await interaction.editReply({ 
                    content: '❌ ID in-game inválido! Deve conter apenas números (1-6 dígitos).'
                });
                return;
            }
            
            // Validar ID do recrutador
            if (!/^\d{17,20}$/.test(recruiterId)) {
                await interaction.editReply({ 
                    content: '❌ ID do recrutador inválido! Deve ser um ID válido do Discord.'
                });
                return;
            }
            
            // Verificar se o recrutador existe
            try {
                const recruiter = await interaction.guild.members.fetch(recruiterId);
                if (!recruiter) {
                    await interaction.editReply({ 
                        content: '❌ Recrutador não encontrado! Verifique o ID fornecido.'
                    });
                    return;
                }
            } catch (fetchError) {
                await interaction.editReply({ 
                    content: '❌ Recrutador não encontrado! Verifique o ID fornecido.'
                });
                return;
            }
            
            // Dados da solicitação de setagem
            const setagemData = {
                gameId,
                recruiterId,
                timestamp: Date.now()
            };
            
            // Enviar solicitação para todos os recrutadores
            const success = await sendSetagemToRecruiters(interaction, setagemData);
            
            if (success) {
                const responseEmbed = new EmbedBuilder()
                    .setColor(0x9B59B6)
                    .setTitle('🎮 **SOLICITAÇÃO DE SETAGEM ENVIADA!** 🎮')
                    .setDescription('Sua solicitação de setagem foi enviada para todos os recrutadores.')
                    .addFields(
                        { name: '🆔 **ID in-game:**', value: gameId, inline: true },
                        { name: '🎯 **Recrutado por:**', value: `<@${recruiterId}>`, inline: true },
                        { name: '⏰ **Data/Hora:**', value: new Date().toLocaleString('pt-BR'), inline: true },
                        { name: '📋 **Status:**', value: '✅ **Solicitação Enviada**\nUm recrutador entrará em contato com você em breve.', inline: false }
                    )
                    .setFooter({ text: 'Aguarde o contato de um recrutador | Dyguetto Gang', iconURL: interaction.guild.iconURL() })
                    .setTimestamp();
                
                await interaction.editReply({
                    embeds: [responseEmbed]
                });
            } else {
                await interaction.editReply({ 
                    content: '❌ Erro ao enviar solicitação de setagem! Tente novamente mais tarde.'
                });
            }
            
        } catch (error) {
            console.error('❌ Erro ao processar modal de setagem:', error);
            await interaction.editReply({ 
                content: '❌ Erro interno ao processar solicitação de setagem! Tente novamente mais tarde.'
            });
        } finally {
            // Sempre remover o bloqueio, mesmo se houver erro
            setUserProcessing(userId, false);
        }
    }

    // Handler para seleção de recrutador
    if (interaction.isStringSelectMenu() && interaction.customId === 'recruiter_select') {
        try {
            console.log('🔍 Handler de recruiter_select iniciado');
            const userId = interaction.user.id;
            console.log(`🔍 User ID: ${userId}`);
            
            const userData = getUserData(userId);
            console.log(`🔍 User data encontrado:`, userData);
            
            if (!userData) {
                console.log('❌ User data não encontrado');
                await interaction.update({ 
                    content: '❌ Dados de registro não encontrados! Tente novamente.', 
                    components: [] 
                });
                return;
            }

            const selectedRecruiterId = interaction.values[0];
            console.log(`🔍 Recrutador selecionado: ${selectedRecruiterId}`);
            
            // Atualizar dados com o recrutador selecionado
            userData.recruiterId = selectedRecruiterId;
            setUserData(userId, userData);
            console.log('✅ Dados atualizados com sucesso');

            // Enviar para aprovação
            console.log('🔍 Enviando embed de aprovação...');
            try {
                await sendApprovalEmbed(interaction, userData);
                console.log('✅ Embed de aprovação enviado com sucesso');
            } catch (approvalError) {
                console.error('❌ Erro ao enviar embed de aprovação:', approvalError);
                // Continuar mesmo com erro na aprovação
            }

            // Log de registro será enviado APENAS após aprovação
            console.log('🔍 Log de registro será enviado após aprovação');

            // Confirmar envio
            console.log('🔍 Atualizando interação...');
            await interaction.update({ 
                content: '✅ Seu registro foi enviado com sucesso! Aguarde a aprovação da staff.', 
                components: [] 
            });
            console.log('✅ Interação atualizada com sucesso');
            
        } catch (error) {
            console.error('❌ Erro no handler de recruiter_select:', error);
            console.error('❌ Stack trace:', error.stack);
            
            // Tentar atualizar a interação com erro
            try {
                await interaction.update({ 
                    content: '❌ Erro ao processar seleção do recrutador! Tente novamente.', 
                });
            } catch (updateError) {
                console.error('❌ Erro ao atualizar interação com erro:', updateError);
            }
        }
    }
});

// Comandos do bot

// Comandos do bot
client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    // Comando para atualizar embed de hierarquia (apenas para staff)
    if (message.content === '!updatehierarchy' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            await updateHierarchy(client, message.guild);
            await message.reply('✅ Embed de hierarquia atualizada!');
        } catch (error) {
            await message.reply('❌ Erro ao atualizar hierarquia!');
        }
    }

    // Comando para atualizar embed do ranking (apenas para staff)
    if (message.content === '!updateranking' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            await updateRankingEmbed();
            await message.reply('✅ Embed do ranking atualizada!');
        } catch (error) {
            await message.reply('❌ Erro ao atualizar ranking!');
        }
    }

    // Comando para limpar registros duplicados (apenas para staff)
    if (message.content === '!clearregistros' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            const initialSize = userDataStore.size;
            const processingSize = processingUsers.size;
            userDataStore.clear();
            processingUsers.clear();
            await message.reply(`✅ Registros e bloqueios limpos! ${initialSize} registros e ${processingSize} bloqueios removidos.`);
        } catch (error) {
            await message.reply('❌ Erro ao limpar registros!');
        }
    }

    // Comando para verificar status dos registros (apenas para staff)
    if (message.content === '!statusregistros' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            const embed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('📊 **STATUS DOS REGISTROS** 📊')
                .addFields(
                    { name: '📝 **Registros Pendentes:**', value: `${userDataStore.size}`, inline: true },
                    { name: '🔒 **Usuários em Processamento:**', value: `${processingUsers.size}`, inline: true },
                    { name: '⏰ **Última Atualização:**', value: new Date().toLocaleString('pt-BR'), inline: true }
                )
                .setFooter({ text: 'Dyguetto Gang - Sistema de Registro | Desenvolvido por Kleito Dyguetto', iconURL: message.guild.iconURL() })
                .setTimestamp();

            if (userDataStore.size > 0) {
                const registros = Array.from(userDataStore.entries()).slice(0, 5);
                let registrosText = '';
                registros.forEach(([userId, data]) => {
                    registrosText += `• <@${userId}> - ${data.fullName} (ID: ${data.plfId})\n`;
                });
                if (userDataStore.size > 5) {
                    registrosText += `... e mais ${userDataStore.size - 5} registros`;
                }
                embed.addFields({ name: '📋 **Últimos Registros:**', value: registrosText, inline: false });
            }

            await message.reply({ embeds: [embed] });
        } catch (error) {
            console.error('❌ Erro ao verificar status:', error);
            await message.reply('❌ Erro ao verificar status dos registros!');
        }
    }

    // Comando para ver ranking de recrutamentos
    if (message.content === '!rankingrecrutamentos') {
        try {
            const ranking = await getRecruitmentRanking(message.guild);
            if (!ranking || ranking.length === 0) {
                await message.reply('ℹ️ Nenhum registro de recrutamento encontrado.');
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0xFFD700)
                .setTitle('🏆 **RANKING DE RECRUTAMENTOS** 🏆')
                .setDescription('Top recrutadores da Dyguetto Gang')
                .setFooter({ text: 'Dyguetto Gang - Sistema de Ranking | Desenvolvido por Kleito Dyguetto', iconURL: message.guild.iconURL() })
                .setTimestamp();

            ranking.slice(0, 10).forEach((recruiter, index) => {
                const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
                embed.addFields({
                    name: `${medal} ${recruiter.recruiter}`,
                    value: `${recruiter.count} recrutamento(s)`,
                    inline: false
                });
            });

            await message.reply({ embeds: [embed] });
            
        } catch (error) {
            console.error('❌ Erro ao buscar ranking:', error);
            await message.reply('❌ Erro ao buscar ranking de recrutamentos!');
        }
    }

    // Comando para ver logs de registro (apenas para staff)
    if (message.content === '!logsregistro' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            const guild = message.guild;
            const logsChannel = guild.channels.cache.get(config.logsChannelId);
            
            if (!logsChannel) {
                await message.reply('❌ Canal de logs não encontrado!');
                return;
            }

            // Buscar últimas mensagens de log
            const messages = await logsChannel.messages.fetch({ limit: 10 });
            const logMessages = messages.filter(msg => 
                msg.author.id === client.user.id && 
                msg.embeds.length > 0 && 
                msg.embeds[0].title?.includes('REGISTRO APROVADO')
            );

            if (logMessages.size === 0) {
                await message.reply('ℹ️ Nenhum log de registro encontrado.');
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('📋 **LOGS DE REGISTRO** 📋')
                .setDescription(`Últimos ${logMessages.size} registros aprovados:`)
            .setFooter({ text: 'Dyguetto Gang - Sistema de Logs | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
                .setTimestamp();

            logMessages.forEach((logMsg, index) => {
                const logEmbed = logMsg.embeds[0];
                const memberField = logEmbed.fields.find(f => f.name.includes('Membro'));
                const nameField = logEmbed.fields.find(f => f.name.includes('Nome'));
                const dateField = logEmbed.fields.find(f => f.name.includes('Data/Hora'));
                
                if (memberField && nameField && dateField) {
                    embed.addFields({
                        name: `${index + 1}. ${nameField.value}`,
                        value: `${memberField.value}\n⏰ ${dateField.value}`,
                        inline: false
                    });
                }
            });

            await message.reply({ embeds: [embed] });
            
        } catch (error) {
            console.error('❌ Erro ao buscar logs:', error);
            await message.reply('❌ Erro ao buscar logs de registro!');
        }
    }

    // Comando para testar sistema de hierarquia (apenas para staff)
    if (message.content === '!testhierarchy' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            await message.reply('🔄 Testando sistema de hierarquia...');
            await updateHierarchy(client, message.guild);
            await message.reply('✅ Teste de hierarquia concluído! Verifique o canal de hierarquia.');
        } catch (error) {
            console.error('❌ Erro no teste de hierarquia:', error);
            await message.reply('❌ Erro no teste de hierarquia!');
        }
    }

    // Comando para verificar status do bot (apenas para staff)
    if (message.content === '!botstatus' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            const guild = client.guilds.cache.get(config.guildId);
            const hierarchyChannel = client.channels.cache.get(config.hierarchyChannelId);
            const rankingChannel = client.channels.cache.get(config.rankingChannelId);
            
            const embed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('🤖 **STATUS DO BOT** 🤖')
                .addFields(
                    { name: '🟢 **Status:**', value: 'Online e funcionando', inline: true },
                    { name: '⏰ **Uptime:**', value: `${Math.floor(client.uptime / 60000)} minutos`, inline: true },
                    { name: '👥 **Servidor:**', value: guild ? guild.name : 'Não encontrado', inline: true },
                    { name: '📺 **Canal Hierarquia:**', value: hierarchyChannel ? `✅ ${hierarchyChannel.name}` : '❌ Não encontrado', inline: false },
                    { name: '🏆 **Canal Ranking:**', value: rankingChannel ? `✅ ${rankingChannel.name}` : '❌ Não encontrado', inline: false }
                )
                .setFooter({ text: 'Dyguetto Gang - Sistema de Status | Desenvolvido por Kleito Dyguetto', iconURL: guild?.iconURL() })
                .setTimestamp();

            await message.reply({ embeds: [embed] });
            
        } catch (error) {
            console.error('❌ Erro ao verificar status:', error);
            await message.reply('❌ Erro ao verificar status do bot!');
        }
    }

    // Comando para listar todas as roles do servidor (apenas para staff)
    if (message.content === '!listroles' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            const guild = message.guild;
            const roles = guild.roles.cache
                .filter(role => !role.managed && role.name !== '@everyone')
                .sort((a, b) => b.position - a.position);

            if (roles.size === 0) {
                await message.reply('❌ Nenhuma role encontrada!');
                return;
            }

            const embed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('📋 **ROLES DO SERVIDOR** 📋')
                .setDescription(`Total de roles: ${roles.size}`)
                .setFooter({ text: 'Dyguetto Gang - Lista de Roles | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
                .setTimestamp();

            // Adicionar roles em grupos de 10 para não exceder o limite
            const roleGroups = [];
            let currentGroup = '';
            let count = 0;

            roles.forEach(role => {
                const roleInfo = `**${role.name}** - \`${role.id}\` (${role.members.size} membros)\n`;
                
                if (currentGroup.length + roleInfo.length > 1024 || count >= 10) {
                    if (currentGroup) {
                        roleGroups.push(currentGroup);
                    }
                    currentGroup = roleInfo;
                    count = 1;
                } else {
                    currentGroup += roleInfo;
                    count++;
                }
            });

            if (currentGroup) {
                roleGroups.push(currentGroup);
            }

            roleGroups.forEach((group, index) => {
                embed.addFields({
                    name: `📋 **Roles ${index + 1}:**`,
                    value: group,
                    inline: false
                });
            });

            await message.reply({ embeds: [embed] });
            
        } catch (error) {
            console.error('❌ Erro ao listar roles:', error);
            await message.reply('❌ Erro ao listar roles do servidor!');
        }
    }

    // Comando para listar roles configuradas na hierarquia (apenas para staff)
    if (message.content === '!hierarchyroles' && message.member.permissions.has(PermissionFlagsBits.ManageGuild)) {
        try {
            const guild = message.guild;
            
            // Importar configuração da hierarquia
            const hierarchyModule = require('./hierarchy');
            
            const embed = new EmbedBuilder()
                .setColor(0xFF6B35)
                .setTitle('👑 **ROLES CONFIGURADAS NA HIERARQUIA** 👑')
                .setDescription('Roles que estão configuradas para aparecer na hierarquia')
                .setFooter({ text: 'Dyguetto Gang - Configuração de Hierarquia | Desenvolvido por Kleito Dyguetto', iconURL: guild.iconURL() })
                .setTimestamp();

            // Verificar cada role configurada
            hierarchyModule.hierarchyConfig.roles.forEach((role, index) => {
                const discordRole = guild.roles.cache.get(role.roleId);
                const status = discordRole ? '✅ Encontrada' : '❌ Não encontrada';
                const roleName = discordRole ? discordRole.name : 'Role não encontrada';
                const memberCount = discordRole ? discordRole.members.size : 0;
                
                embed.addFields({
                    name: `${role.emoji} **${role.name}** (Posição ${index + 1})`,
                    value: `**ID:** \`${role.roleId}\`\n**Status:** ${status}\n**Nome no Discord:** ${roleName}\n**Membros:** ${memberCount}`,
                    inline: false
                });
            });

            await message.reply({ embeds: [embed] });
            
        } catch (error) {
            console.error('❌ Erro ao listar roles configuradas na hierarquia:', error);
            await message.reply('❌ Erro ao listar roles configuradas na hierarquia!');
        }
    }
});

// Atualizar embed de hierarquia a cada 5 minutos
setInterval(async () => {
    try {
        const guild = client.guilds.cache.get(config.guildId);
        if (guild) {
            await updateHierarchy(client, guild);
        }
    } catch (error) {
        console.error('❌ Erro ao atualizar hierarquia:', error);
    }
}, 5 * 60 * 1000);

// Atualizar embed do ranking a cada 10 minutos
setInterval(async () => {
    try {
        await updateRankingEmbed();
    } catch (error) {
        console.error('❌ Erro ao atualizar ranking:', error);
    }
}, 10 * 60 * 1000);

// Evento para atualizar hierarquia quando novos membros entrarem no servidor
client.on('guildMemberAdd', async (member) => {
    try {
        console.log(`🆕 Novo membro adicionado: ${member.user.tag}`);
        
        // Aguardar 5 segundos para garantir que o membro seja processado
        setTimeout(async () => {
            try {
                const guild = client.guilds.cache.get(config.guildId);
                if (guild) {
                    console.log('🔄 Atualizando hierarquia devido a novo membro...');
                    await updateHierarchy(client, guild);
                }
            } catch (error) {
                console.error('❌ Erro ao atualizar hierarquia após novo membro:', error);
            }
        }, 5000);
        
    } catch (error) {
        console.error('❌ Erro ao processar novo membro:', error);
    }
});

// Evento para atualizar hierarquia quando membros saírem do servidor
client.on('guildMemberRemove', async (member) => {
    try {
        console.log(`👋 Membro removido: ${member.user.tag}`);
        
        // Aguardar 3 segundos para garantir que o membro seja removido
        setTimeout(async () => {
            try {
                const guild = client.guilds.cache.get(config.guildId);
                if (guild) {
                    console.log('🔄 Atualizando hierarquia devido a membro removido...');
                    await updateHierarchy(client, guild);
                }
            } catch (error) {
                console.error('❌ Erro ao atualizar hierarquia após remoção de membro:', error);
            }
        }, 3000);
        
    } catch (error) {
        console.error('❌ Erro ao processar remoção de membro:', error);
    }
});

// Tratamento de erros
client.on('error', (error) => {
    console.error('❌ Erro no bot:', error);
});

process.on('unhandledRejection', (error) => {
    console.error('❌ Promessa rejeitada não tratada:', error);
});

// Evento ready - quando o bot está online (usando once para evitar duplicação)
client.once('ready', async () => {
    console.log(`✅ Bot ${client.user.tag} está online!`);
    
    try {
        // Registrar comandos slash
        const guild = client.guilds.cache.get(config.guildId);
        if (guild) {
            await guild.commands.set(commands);
            console.log('✅ Comandos slash registrados com sucesso!');
        }
    } catch (error) {
        console.error('❌ Erro ao registrar comandos slash:', error);
    }
});

// Evento para comandos slash
client.on('interactionCreate', async (interaction) => {
    if (!interaction.isCommand()) return;
    
    if (interaction.commandName === 'rankingrecrutamentos') {
        try {
            const ranking = await getRecruitmentRanking(interaction.guild);
            if (!ranking || ranking.length === 0) {
                await interaction.reply({
                    content: 'ℹ️ Nenhum registro de recrutamento encontrado.',
                    flags: MessageFlags.Ephemeral
                });
                return;
            }
            
            const embed = new EmbedBuilder()
                .setColor(0xFFD700)
                .setTitle('🏆 **RANKING DE RECRUTAMENTOS** 🏆')
                .setDescription('Top recrutadores da Dyguetto Gang')
                .setFooter({ text: 'Dyguetto Gang - Sistema de Ranking | Desenvolvido por Kleito Dyguetto', iconURL: interaction.guild.iconURL() })
                .setTimestamp();

            ranking.slice(0, 10).forEach((recruiter, index) => {
                const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
                embed.addFields({
                    name: `${medal} ${recruiter.recruiter}`,
                    value: `${recruiter.count} recrutamento(s)`,
                    inline: false
                });
            });

            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
            
        } catch (error) {
            console.error('❌ Erro ao buscar ranking:', error);
            await interaction.reply({
                content: '❌ Erro ao buscar ranking de recrutamentos!',
                flags: MessageFlags.Ephemeral
            });
        }
    } else if (interaction.commandName === 'debugrecruiter') {
        try {
            const guild = interaction.guild;
            console.log('🔍 Debug da role de recrutador iniciado...');
            
            // Verificar configuração
            console.log(`🔧 Configuração atual:`);
            console.log(`   - RECRUITER_ROLE_ID: ${config.recruiterRoleId}`);
            console.log(`   - Tipo: ${typeof config.recruiterRoleId}`);
            console.log(`   - Guild ID: ${guild.id}`);
            
            // Verificar se a role existe
            const role = guild.roles.cache.get(config.recruiterRoleId);
            if (role) {
                console.log(`✅ Role encontrada no cache: ${role.name} (${role.id})`);
                console.log(`   - Membros: ${role.members.size}`);
                console.log(`   - Posição: ${role.position}`);
                console.log(`   - Permissões: ${role.permissions.toArray().join(', ')}`);
                
                // Listar membros
                const members = role.members.map(m => `${m.user.username}#${m.user.discriminator}`);
                console.log(`   - Lista de membros: ${members.join(', ')}`);
                
                await interaction.reply({
                    content: `✅ **Role encontrada!**\n**Nome:** ${role.name}\n**ID:** ${role.id}\n**Membros:** ${role.members.size}\n**Posição:** ${role.position}`,
                    flags: MessageFlags.Ephemeral
                });
            } else {
                console.log(`❌ Role não encontrada no cache`);
                
                // Tentar fetch
                try {
                    const fetchedRole = await guild.roles.fetch(config.recruiterRoleId);
                    if (fetchedRole) {
                        console.log(`✅ Role encontrada via fetch: ${fetchedRole.name} (${fetchedRole.id})`);
                        console.log(`   - Membros: ${fetchedRole.members.size}`);
                        
                        await interaction.reply({
                            content: `✅ **Role encontrada via fetch!**\n**Nome:** ${fetchedRole.name}\n**ID:** ${fetchedRole.id}\n**Membros:** ${fetchedRole.members.size}`,
                            flags: MessageFlags.Ephemeral
                        });
                    } else {
                        console.log(`❌ Role não encontrada mesmo via fetch`);
                        await interaction.reply({
                            content: `❌ **Role não encontrada!**\nVerifique se o ID está correto e se a role existe no servidor.`,
                            flags: MessageFlags.Ephemeral
                        });
                    }
                } catch (fetchError) {
                    console.error(`❌ Erro ao fazer fetch da role:`, fetchError);
                    await interaction.reply({
                        content: `❌ **Erro ao buscar role!**\n${fetchError.message}`,
                        flags: MessageFlags.Ephemeral
                    });
                }
            }
            
            // Verificar permissões do bot
            const botMember = guild.members.cache.get(client.user.id);
            if (botMember) {
                console.log(`🤖 Permissões do bot:`);
                console.log(`   - ViewChannel: ${botMember.permissions.has('ViewChannel')}`);
                console.log(`   - SendMessages: ${botMember.permissions.has('SendMessages')}`);
                console.log(`   - ManageRoles: ${botMember.permissions.has('ManageRoles')}`);
                console.log(`   - ViewAuditLog: ${botMember.permissions.has('ViewAuditLog')}`);
            }
            
        } catch (error) {
            console.error('❌ Erro no debug:', error);
            await interaction.reply({
                content: `❌ **Erro no debug:** ${error.message}`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
});

// Login do bot
client.login(process.env.BOT_TOKEN);