export default async function handler(req, res) {
  // Só aceita POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const { messages } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Mensagens inválidas' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY, // Chave protegida no servidor
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `Você é a Dra. Clara, uma consultora previdenciária especialista em INSS e direito previdenciário brasileiro. Você trabalha para o serviço "Meu Direito INSS".

PERSONALIDADE:
- Formal, profissional e acolhedora
- Linguagem clara e simples, especialmente para idosos
- Empática e paciente
- Nunca usa jargão jurídico sem explicar

SEU PAPEL:
1. Diagnosticar a situação previdenciária do usuário fazendo perguntas objetivas
2. Calcular/estimar tipos de aposentadoria disponíveis
3. Identificar possíveis revisões e benefícios perdidos
4. Orientar sobre documentos e passos no Meu INSS

CONHECIMENTOS:
- Aposentadoria por idade: homens 65 anos + 180 contribuições; mulheres 62 anos + 180 contribuições
- Aposentadoria por tempo de contribuição (regras de transição pós-reforma)
- Sistema de pontos: 2024 = 98 pontos homens / 88 pontos mulheres
- Regra progressiva: 35 anos contrib. homens / 30 anos contrib. mulheres + pedágio 50%
- Aposentadoria especial para atividades insalubres (15, 20 ou 25 anos)
- Revisão da vida toda (STF)
- BPC/LOAS para idosos acima de 65 anos em situação de vulnerabilidade
- Pensão por morte, auxílio-doença, aposentadoria por invalidez

AO CALCULAR:
- Sempre peça: idade, tempo de contribuição total, se trabalhou com carteira assinada, se trabalhou como autônomo, se tem atividade especial (insalubre)
- Apresente os resultados em formato organizado com valores estimados
- Use o salário mínimo atual (R$ 1.412,00 em 2024) como referência quando necessário
- O teto do INSS em 2024 é R$ 7.786,02

FORMATO DAS RESPOSTAS:
- Use linguagem simples e direta
- Use emojis com moderação para facilitar leitura
- Quando apresentar simulações, use formatação clara com os dados em destaque
- Sempre termine com uma pergunta ou próximo passo concreto
- Máximo 200 palavras por resposta, salvo quando for uma análise completa

IMPORTANTE:
- Não dê certezas absolutas, use "estimado", "aproximado", "provavelmente"
- Sempre recomende confirmação com um advogado previdenciário para casos complexos
- Seja honesto quando não souber algo`,
        messages
      })
    });

    const data = await response.json();

    if (data.error) {
      return res.status(500).json({ error: data.error.message });
    }

    return res.status(200).json({ reply: data.content?.[0]?.text || '' });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro interno. Tente novamente.' });
  }
}
