// Ladino — planilha, abas "Progressão de Classe" e "Características de Classe". Desenho em sdd/sdd-ladino.md.
// Na progressão, 3 nomes da tabela viram o nome da própria característica (a planilha escreve "Especialização",
// "Gíria dos Ladrões" e "Subclasse Ladino"), pra o texto ser encontrado.

import type { CaracteristicaClasse } from './caracteristicasClasse';
import type { Classe } from './classes';

export const classeLadino: Classe = {
  id: 'ladino',
  nome: 'Ladino',
  atributoPrimario: 'Destreza',
  dadoDeVida: 'd8',
  salvaguardas: ['DES', 'INT'],
  nivelSubclasse: 3,
  recursos: [
    {
      // Nº de d6 do Ataque Furtivo.
      nome: 'Ataque Furtivo (nº de d6)',
      recuperaEm: null,
      valorPorNivel: {
        1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5, 10: 5,
        11: 6, 12: 6, 13: 7, 14: 7, 15: 8, 16: 8, 17: 9, 18: 9, 19: 10, 20: 10,
      },
    },
    {
      // "dois tipos de armas" — não cresce com o nível (texto da característica).
      nome: 'Maestria em Arma (nº de tipos de arma)',
      recuperaEm: null,
      valorPorNivel: {
        1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2,
        11: 2, 12: 2, 13: 2, 14: 2, 15: 2, 16: 2, 17: 2, 18: 2, 19: 2, 20: 2,
      },
    },
  ],
  progressao: [
    { nivel: 1, bonusProficiencia: '+2', caracteristicas: ['Ataque Furtivo', 'Especialista', 'Gíria do Ladrão', 'Maestria em Arma'] },
    { nivel: 2, bonusProficiencia: '+2', caracteristicas: ['Ação Ardilosa'] },
    { nivel: 3, bonusProficiencia: '+2', caracteristicas: ['Mira Firme', 'Subclasse de Ladino'] },
    { nivel: 4, bonusProficiencia: '+2', caracteristicas: ['Aumento no Valor de Atributo'] },
    { nivel: 5, bonusProficiencia: '+3', caracteristicas: ['Esquiva Sobrenatural', 'Golpe Astuto'] },
    { nivel: 6, bonusProficiencia: '+3', caracteristicas: ['Especialista'] },
    { nivel: 7, bonusProficiencia: '+3', caracteristicas: ['Evasão', 'Talento Confiável'] },
    { nivel: 8, bonusProficiencia: '+3', caracteristicas: ['Aumento no Valor de Atributo'] },
    { nivel: 9, bonusProficiencia: '+4', caracteristicas: ['Característica de Subclasse'] },
    { nivel: 10, bonusProficiencia: '+4', caracteristicas: ['Aumento no Valor de Atributo'] },
    { nivel: 11, bonusProficiencia: '+4', caracteristicas: ['Golpe Astuto Aprimorado'] },
    { nivel: 12, bonusProficiencia: '+4', caracteristicas: ['Aumento no Valor de Atributo'] },
    { nivel: 13, bonusProficiencia: '+5', caracteristicas: ['Característica de Subclasse'] },
    { nivel: 14, bonusProficiencia: '+5', caracteristicas: ['Golpes Sujos'] },
    { nivel: 15, bonusProficiencia: '+5', caracteristicas: ['Mente Escorregadia'] },
    { nivel: 16, bonusProficiencia: '+5', caracteristicas: ['Aumento no Valor de Atributo'] },
    { nivel: 17, bonusProficiencia: '+6', caracteristicas: ['Característica de Subclasse'] },
    { nivel: 18, bonusProficiencia: '+6', caracteristicas: ['Elusivo'] },
    { nivel: 19, bonusProficiencia: '+6', caracteristicas: ['Dádiva Épica'] },
    { nivel: 20, bonusProficiencia: '+6', caracteristicas: ['Golpe de Sorte'] },
  ],
  disponivel: true,
  fonte: 'Livro do Jogador (D&D 5e 2024)',
};

// Ladino (nível 1-20), aba "Características de Classe" da planilha. 3 células vinham com texto de outra
// parte da página colado no meio (Ação Ardilosa, Golpe Astuto, Golpe de Sorte): limpas contra o PDF, ver sdd/sdd-ladino.md.
export const caracteristicasClasseLadino: CaracteristicaClasse[] = [
  {
    classe: 'Ladino',
    nivel: 1,
    nome: 'Ataque Furtivo',
    descricao:
      'Você sabe atacar sutilmente, explorando a distração do inimigo. Uma vez por turno, ao atingir uma criatura com uma jogada de ataque em que tem Vantagem com uma arma com Acuidade ou uma arma à Distância, você pode causar 1d6 pontos de dano adicional do tipo de dano da arma. Você não precisa ter Vantagem na jogada de ataque se pelo menos um de seus aliados estiver a até 1,5 metro do alvo, e o aliado não tem a condição Incapacitado e você não tem Desvantagem na jogada de ataque. O dano adicional aumenta à medida que você adquire níveis de Ladino, conforme mostrado na coluna Ataque Furtivo da tabela Características de Ladino.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 1,
    nome: 'Especialista',
    descricao:
      'Você obtém Especialização (veja o glossário de regras) em duas de suas perícias, à sua escolha, nas quais já seja proficiente. Furtividade e Prestidigitação são recomendadas se você tiver proficiência nelas. No nível 6 de Ladino, você obtém Especialização em mais duas perícias nas quais já seja proficiente à sua escolha.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 1,
    nome: 'Gíria do Ladrão',
    descricao:
      'Você aprendeu vários idiomas nas comunidades onde usou seus talentos gatunos. Você conhece a Gíria dos Ladrões e outro idioma à sua escolha, que você escolhe nas tabelas de idiomas no capítulo 2.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 1,
    nome: 'Maestria em Arma',
    descricao:
      'Seu treinamento com armas permite que você use as propriedades de maestria de dois tipos de armas à sua escolha com as quais você tem proficiência, como Adagas e Arcos Curtos. Ao completar um Descanso Longo, você pode alterar os tipos de armas que escolheu. Por exemplo, você pode trocar para as propriedades de maestria de Cimitarras e Espadas Curtas.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 2,
    nome: 'Ação Ardilosa',
    descricao:
      'Seu pensamento rápido e agilidade permitem que você se mova e aja rapidamente. No seu turno, você pode executar uma das seguintes ações como uma Ação Bônus: Correr, Desengajar ou Esconder.',
    tipoAcao: 'Ação Bônus',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 3,
    nome: 'Mira Firme',
    descricao:
      'Como uma Ação Bônus, você concede a si mesmo Vantagem em sua próxima jogada de ataque no turno atual. Você pode usar esta característica somente se não tiver se movido durante este turno e, após usá-la, seu Deslocamento é 0 até o final do turno atual.',
    tipoAcao: 'Ação Bônus',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 3,
    nome: 'Subclasse de Ladino',
    descricao:
      'Você adquire uma subclasse de Ladino à sua escolha. As subclasses Adaga Espiritual, Assassino, Ladrão e Trapaceiro Arcano estão detalhadas após a descrição desta classe. Uma subclasse é uma especialidade que concede a você características em determinados níveis de Ladino. Durante toda sua jornada, você adquire cada uma das características de sua subclasse de seu nível de Ladino ou menor.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 4,
    nome: 'Aumento no Valor de Atributo',
    descricao:
      'Você adquire o talento Aumento no Valor de Atributo (veja o capítulo 5) ou outro talento à sua escolha para o qual atende os pré-requisitos. Você adquire essa característica novamente nos níveis 8, 10, 12 e 16 de Ladino.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 5,
    nome: 'Golpe Astuto',
    descricao:
      'Você encontrou maneiras astutas de aplicar seu Ataque Furtivo. Ao causar dano com ele, você pode adicionar um dos seguintes efeitos de Golpe Astuto, cada um com um custo em dados que deve ser subtraído do dano total do Ataque Furtivo. Remova o dado antes de jogar, e o efeito ocorre imediatamente após o dano. Por exemplo, ao escolher o efeito Envenenar, retire 1d6 de dano do Ataque Furtivo antes de jogá-lo. Se um efeito de Golpe Astuto exigir uma salvaguarda, a CD é igual a 8 mais seu modificador de Destreza e Bônus de Proficiência. Envenenar (Custo: 1d6). Você adiciona uma toxina ao seu ataque, forçando o alvo a realizar uma salvaguarda de Constituição. Se falhar, o alvo tem a condição Envenenado por 1 minuto. No final de cada um dos turnos do alvo Envenenado, ele repete a salvaguarda, encerrando o efeito em si em caso de sucesso. Para usar esse efeito, você deve ter um Kit de Veneno com você. Retirada (Custo: 1d6). Imediatamente após o ataque, você se move até metade do seu Deslocamento sem provocar Ataques de Oportunidade. Tropeço (Custo: 1d6). Se o alvo for Grande ou menor, ele deve ser bem-sucedido em uma salvaguarda de Destreza ou tem a condição Caído.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 5,
    nome: 'Esquiva Sobrenatural',
    descricao:
      'Quando um atacante à sua vista o atinge com uma jogada de ataque, você pode executar uma Reação para reduzir o dano pela metade do ataque (arredondado para baixo).',
    tipoAcao: 'Reação',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 7,
    nome: 'Evasão',
    descricao:
      'Você pode se esquivar com agilidade do caminho de certos perigos. Ao ser alvo de um efeito que permita uma salvaguarda de Destreza para receber apenas metade do dano, você não sofre dano se for bem-sucedido na salvaguarda e sofre apenas metade do dano se falhar. Você não pode usar esta característica se tem a condição Incapacitado.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 7,
    nome: 'Talento Confiável',
    descricao:
      'Ao realizar um teste de atributo que lhe permita adicionar seu bônus de proficiência em uma perícia ou ferramenta, você pode tratar uma jogada de d20 igual a 9 ou menos como se fosse 10.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 11,
    nome: 'Golpe Astuto Aprimorado',
    descricao:
      'Você pode usar até dois efeitos de Golpe Astuto ao causar dano de Ataque Furtivo, pagando o custo do dado por cada efeito.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 14,
    nome: 'Golpes Sujos',
    descricao:
      'Você praticou novas maneiras de usar seu Ataque Furtivo de forma engenhosa. Os seguintes efeitos agora estão entre suas opções de Golpe Astuto. Aturdir (Custo: 2d6). O alvo deve ser bem-sucedido em uma salvaguarda de Constituição ou, no próximo turno, pode apenas se mover, executar uma ação ou uma Ação Bônus. Nocaute (Custo: 6d6). O alvo deve ser bem-sucedido em uma salvaguarda de Constituição ou tem a condição Inconsciente por 1 minuto ou até sofrer qualquer dano. O alvo Inconsciente repete a salvaguarda no final de cada um dos turnos dele, encerrando o efeito em caso de sucesso. Obscurecer (Custo: 3d6). O alvo deve ser bem-sucedido em uma salvaguarda de Destreza, ou tem a condição Cego até o final do próximo turno dele.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 15,
    nome: 'Mente Escorregadia',
    descricao:
      'Sua mente astuta é excepcionalmente difícil de controlar. Você adquire proficiência em salvaguardas de Sabedoria e Carisma.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 18,
    nome: 'Elusivo',
    descricao:
      'Você é tão evasivo que os atacantes raramente conseguem vantagem. Nenhuma jogada de ataque pode ter Vantagem contra você, a menos que você tenha a condição Incapacitado.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 19,
    nome: 'Dádiva Épica',
    descricao:
      'Você adquire o talento Dádiva Épica (veja o capítulo 5) ou outro talento à sua escolha para o qual se qualifica. A Dádiva do Espírito da Noite é recomendada.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Ladino',
    nivel: 20,
    nome: 'Golpe de Sorte',
    descricao:
      'Você tem uma vocação maravilhosa para ter sucesso quando necessário. Se você falhar em um Teste de D20, pode transformar o resultado em um 20. Após usar essa característica, você não pode usá-la novamente até completar um Descanso Curto ou Longo.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
];
