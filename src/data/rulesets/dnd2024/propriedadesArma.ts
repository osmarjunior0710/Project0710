// Definições das propriedades de arma — texto do Livro do Jogador (2024), Cap. 6 "Propriedades". A planilha só
// lista os nomes por arma, não o que cada um faz. Arremesso e Munição levam junto o texto de "Alcance".

const ALCANCE =
  'Alcance: os dois números são o alcance normal e o máximo, em metros. Ao atacar um alvo além do alcance normal, você tem Desvantagem na jogada de ataque. Não é possível atacar um alvo além do alcance máximo.';

export const propriedadesArma: Record<string, string> = {
  Acuidade:
    'Ao realizar um ataque com uma arma que possui Acuidade, utilize seu modificador de Força ou Destreza, à sua escolha, para as jogadas de ataque e dano. Você deve aplicar o mesmo modificador em ambas as jogadas.',
  Arremesso: `Se uma arma possui a propriedade Arremesso, você pode arremessá-la para realizar um ataque à distância, e pode sacar essa arma como parte do ataque. Se a arma for corpo a corpo, utilize o mesmo modificador de atributo para as jogadas de ataque e dano que você emprega ao realizar um ataque corpo a corpo com essa arma. ${ALCANCE}`,
  'Duas Mãos': 'Uma arma de Duas Mãos exige o uso de duas mãos quando você ataca com ela.',
  Extensão:
    'Uma arma de Extensão adiciona 1,5 metro ao seu alcance quando você ataca com ela, bem como ao determinar seu alcance para realizar Ataques de Oportunidade com ela.',
  Leve: 'Quando você executa a ação Atacar em seu turno e usa uma arma Leve, pode realizar um ataque adicional como uma Ação Bônus mais tarde no mesmo turno. Esse ataque adicional deve ser realizado com uma arma Leve diferente, e você não adiciona seu modificador de atributo ao dano do ataque adicional, a menos que esse modificador seja negativo.',
  Munição: `Você só pode usar uma arma com a propriedade Munição para realizar um ataque à distância se tiver munição disponível. Cada ataque gasta uma peça de munição. Sacar a munição é parte do ataque (você precisa de uma mão livre para carregar uma arma com uma mão). Após uma luta, você pode gastar 1 minuto para recuperar metade da munição (arredondado para baixo) que utilizou na luta; o restante é perdido. ${ALCANCE}`,
  Pesada:
    'Você tem Desvantagem em jogadas de ataque com uma arma Pesada se for uma arma Corpo a Corpo e seu valor de Força for inferior a 13, ou se for uma arma à Distância e seu valor de Destreza for inferior a 13.',
  Recarga:
    'Você pode disparar apenas uma única peça de munição de uma arma com Recarga ao executar uma ação, uma Ação Bônus ou uma Reação para dispará-la, independentemente do número de ataques que você normalmente pode realizar.',
  Versátil:
    'Uma arma Versátil pode ser usada com uma ou duas mãos. Um valor de dano entre parênteses aparece com a propriedade. A arma causa esse dano quando usada com as duas mãos ao realizar um ataque corpo a corpo.',
};
