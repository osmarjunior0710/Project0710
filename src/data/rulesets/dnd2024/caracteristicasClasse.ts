// Gerado a partir de dnd-master-referencia.xlsx, aba "Características
// de Classe". Não editar valores à mão.
//
import type { StatusImplementacao } from './statusImplementacao';
import { caracteristicasClassePsionico } from './classePsionico';
import { caracteristicasClasseLadino } from './classeLadino';

// Guerreiro e Bardo importados por enquanto (base, sem subclasses). Na
// célula da planilha, as descrições dos níveis 2 ("Mente Tática"), 5
// ("Ataque Extra") e 20 ("Três Ataques Extras") do Guerreiro, e "Conjuração"
// (1) e "Palavras de Criação" (20) do Bardo, vêm com uma tabela/lista
// inteira colada dentro do texto (problema de extração da planilha,
// mesmo padrão já visto em "Ferramentas de Entalhador" da aba
// Ferramentas) — removido ao importar aqui, mantendo o parágrafo de
// regra intacto e idêntico ao original. Registrado em PENDENCIAS.md.

export interface CaracteristicaClasse {
  classe: string;
  nivel: number;
  nome: string;
  descricao: string;
  tipoAcao: string;
  /** Ver CLAUDE.md §12.1. Opcional — preenchido só na classe/subclasse do
   * foco em andamento; `undefined` nas demais (ainda não classificadas). */
  statusImplementacao?: StatusImplementacao;
  /** Magia concedida como "sempre preparada" por essa característica de
   * CLASSE BASE (não subclasse — pra isso ver `magiasFixasPorNivel` em
   * `caracteristicasSubclasse.ts`), com N usos grátis (sem gastar espaço
   * de magia) que recarregam no Descanso Longo. Padrão confirmado no
   * livro em pelo menos 3 características (Destruição do Paladino,
   * Montaria Fiel, Contatar Patrono do Bruxo — esse último ainda não
   * migrado, ver Backlog.md). `undefined` = essa característica não
   * concede nenhuma magia fixa. */
  magiaFixaConcedida?: { nomeMagia: string; usosGratisPorDescansoLongo: number };
  /** Truques que essa característica de CLASSE BASE concede de graça, fora do limite de truques (ex.: Telecinese Sutil do
   * Psiônico → Mãos Mágicas). Mesmo padrão de `truquesConcedidos` das subclasses — ver `core/magiasSubclasse.ts`. */
  truquesConcedidos?: string[];
}

const caracteristicasClasseOficiais: CaracteristicaClasse[] = [
  {
    classe: 'Guerreiro',
    nivel: 1,
    nome: 'Estilo de Luta',
    descricao:
      'Você aprimorou suas proezas marciais e tem um talento de Estilo de Luta à sua escolha (veja também o capítulo 5). Sempre que atinge um nível de Guerreiro, você pode substituir o talento que escolheu por um talento diferente de Estilo de Luta.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 1,
    nome: 'Maestria em Arma',
    descricao:
      'Seu treinamento com armas permite que você utilize as propriedades de maestria com três tipos de armas Simples ou Marciais à sua escolha. Sempre que completar um Descanso Longo, você pode praticar movimentos com armas e alterar uma dessas escolhas de armas. Ao alcançar certos níveis de Guerreiro, você adquire a habilidade de usar as propriedades de maestria de mais tipos de armas, conforme mostrado na coluna Maestria em Armas da tabela Características de Guerreiro.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 1,
    nome: 'Recuperar Fôlego',
    descricao:
      'Você tem uma reserva limitada de resistência física e mental que pode usar. Como uma Ação Bônus, você pode usá-la para recuperar Pontos de Vida iguais a 1d10 mais seu nível de Guerreiro. Você pode usar essa característica duas vezes. Você recupera um uso gasto quando completa um Descanso Curto e restaura todos os usos gastos quando completa um Descanso Longo. Ao atingir certos níveis de Guerreiro, você adquire mais usos dessa característica, conforme mostrado na coluna Recuperar Fôlego da tabela Características de Guerreiro.',
    tipoAcao: 'Ação Bônus',
  },
  {
    classe: 'Guerreiro',
    nivel: 2,
    nome: 'Mente Tática',
    descricao:
      'Você tem uma mente para táticas dentro e fora do campo de batalha. Ao falhar em um teste de atributo, você pode gastar um uso de seu Recuperar Fôlego para tentar alcançar a vitória. Em vez de recuperar Pontos de Vida, você joga 1d10 e adiciona o resultado ao teste de atributo, potencialmente transformando-o em sucesso. Se o teste ainda assim falhar, esse uso do Recuperar Fôlego não é gasto.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 2,
    nome: 'Surto de Ação',
    descricao:
      'Você pode se esforçar além de seus limites normais por um momento. No seu turno, você pode executar uma ação adicional, exceto a ação Usar Magia. Após usar esta característica, você não pode usá-la novamente até completar um Descanso Curto ou Longo. A partir do nível 17, você pode usá-lo duas vezes antes de um descanso, mas apenas uma vez em um turno.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 3,
    nome: 'Subclasse de Guerreiro',
    descricao:
      'Você adquire uma subclasse de Guerreiro à sua escolha. As subclasses Campeão, Cavaleiro Místico, Combatente Psíquico e Mestre da Batalha estão detalhadas após a descrição desta classe. Uma subclasse é uma especialidade que concede a você características em determinados níveis de Guerreiro. Pelo resto de sua jornada, você adquire cada uma das características de sua subclasse de seu nível de Guerreiro ou menor.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 4,
    nome: 'Aumento no Valor de Atributo',
    descricao:
      'Você adquire o talento Aumento no Valor de Atributo (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. Você adquire essa característica novamente nos níveis 6, 8, 12, 14 e 16 de Guerreiro.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 5,
    nome: 'Ajuste Tático',
    descricao:
      'Sempre que executar uma Ação Bônus para seu Recuperar Fôlego, você pode mover-se até metade do seu Deslocamento sem provocar Ataques de Oportunidade.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 5,
    nome: 'Ataque Extra',
    descricao: 'Você pode atacar duas vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 9,
    nome: 'Indomável',
    descricao:
      'Ao falhar em uma salvaguarda, você pode jogá-la novamente adicionando um bônus igual ao seu nível de Guerreiro. Você deve usar o novo resultado e não pode usar essa característica novamente até completar um Descanso Longo. A partir do nível 13, você pode usar essa característica duas vezes antes de um Descanso Longo e três vezes antes de um Descanso Longo ao atingir o nível 17.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 9,
    nome: 'Mestre Tático',
    descricao:
      'Ao atacar com uma arma cuja propriedade de maestria você pode usar, você pode substituir essa propriedade pela propriedade Empurrar, Drenar ou Lentidão para esse ataque.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 11,
    nome: 'Dois Ataques Extras',
    descricao: 'Você pode atacar três vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 13,
    nome: 'Ataques Estudados',
    descricao:
      'Você estuda seus oponentes e aprende com cada ataque que realiza. Se você realizar uma jogada de ataque contra uma criatura e errar, você tem Vantagem em sua próxima jogada de ataque contra essa criatura antes do final do seu próximo turno.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 19,
    nome: 'Dádiva Épica',
    descricao:
      'Você adquire o talento Dádiva Épica (veja o capítulo 5) ou outro talento à sua escolha para o qual se qualifica. Dádiva da Proeza em Combate é recomendada.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Guerreiro',
    nivel: 20,
    nome: 'Três Ataques Extras',
    descricao: 'Você pode atacar quatro vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.',
    tipoAcao: 'Passiva / Estática',
  },
  // Bardo — as células "Conjuração" (nível 1) e "Palavras de Criação"
  // (nível 20) tinham conteúdo de OUTRA parte do livro colado dentro
  // (a tabela de progressão inteira, e a lista de magias de Bardo
  // inteira, respectivamente) — mesmo problema de extração documentado
  // no CLAUDE.md pra outras classes/subclasses. Removido aqui,
  // mantendo o parágrafo de regra real intacto. "Inspiração Superior"
  // também tinha uma frase solta de outra seção colada no fim,
  // removida. Ver PENDENCIAS.md.
  {
    classe: 'Bardo',
    nivel: 1,
    nome: 'Inspiração de Bardo',
    descricao:
      'Você pode inspirar outros sobrenaturalmente por meio de palavras, música ou dança. Essa inspiração é representada pelo seu dado de Inspiração de Bardo, que é um d6. Usando Inspiração de Bardo. Como uma Ação Bônus, você pode inspirar outra criatura a até 18 metros de você que possa vê-lo ou ouvi-lo. Essa criatura recebe um de seus dados de Inspiração de Bardo. Uma criatura pode ter apenas um dado de Inspiração de Bardo de cada vez. Uma vez, dentro da próxima uma hora, após a criatura falhar em um Teste de D20, ela pode jogar o dado de Inspiração de Bardo e adicionar o resultado ao D20, transformando potencialmente a falha em sucesso. O dado de Inspiração de Bardo é gasto quando for jogado. Quantidade de Usos. Você pode conceder um dado de Inspiração de Bardo um número de vezes igual ao seu modificador de Carisma (mínimo de uma vez), e você restaura todos os usos gastos ao completar um Descanso Longo. Em Níveis Superiores. Seu dado de Inspiração de Bardo muda quando você atinge certos níveis de Bardo, conforme mostrado na coluna Dados de Inspiração da tabela Características de Bardo. O dado se torna um d8 no nível 5, um d10 no nível 10 e um d12 no nível 15.',
    tipoAcao: 'Ação Bônus',
  },
  {
    classe: 'Bardo',
    nivel: 1,
    nome: 'Conjuração',
    descricao:
      'Você aprendeu a conjurar magias através de suas artes bárdicas. Veja o capítulo 7 para as regras sobre conjuração de magias. As informações abaixo detalham como você utiliza essas regras com as magias de Bardo, explicadas na lista de magias de Bardo mais adiante na descrição da classe. Truques. Você conhece dois truques à sua escolha da lista de magias de Bardo. Luzes Dançantes e Zombaria Perversa são recomendadas. Sempre que você alcança um nível de Bardo, pode substituir um dos seus truques por outro truque à sua escolha da lista de magias de Bardo. Ao atingir os níveis 4 e 10, você aprende mais um truque à sua escolha da lista de magias de Bardo, conforme mostrado na coluna Truques da tabela Características de Bardo. Espaços de Magia. A tabela Características de Bardo mostra quantos espaços de magia você tem para conjurar suas magias de 1º círculo ou superior. Você restaura todos os espaços gastos quando completa um Descanso Longo. Magias Preparadas de 1º Círculo ou Superior. Você prepara a lista de magias de 1º círculo ou superior que estão disponíveis para você conjurar com esta característica. Para começar, escolha quatro magias de 1º círculo da lista de magias de Bardo. Enfeitiçar Pessoa, Leque Cromático, Palavra Curativa e Sussurros Dissonantes são recomendadas. O número de magias em sua lista aumenta à medida que você alcança níveis de Bardo, conforme mostrado na coluna Magias Preparadas da tabela Características de Bardo. Sempre que esse número aumentar, escolha magias adicionais da lista de magias de Bardo até que o número de magias em sua lista corresponda ao número da tabela. As magias escolhidas devem ser de um círculo para o qual você possui espaços de magia. Por exemplo, se você é um Bardo de nível 3, sua lista de magias preparadas pode incluir seis magias de 1º ou 2º círculo em qualquer combinação. Se outra característica de Bardo lhe der magias que você sempre tem preparadas, essas magias não contam para o número de magias que você pode preparar com esta característica, mas essas magias, de outra forma, contam como magias de Bardo para você. Mudando Suas Magias Preparadas. Sempre que você obtém um nível de Bardo, pode substituir uma magia em sua lista por outra magia de Bardo para a qual você tem espaços de magia. Atributo de Conjuração. Carisma é seu atributo de conjuração para suas magias de Bardo. Foco de Conjuração. Você pode usar um Instrumento Musical como Foco de Conjuração para suas magias de Bardo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 2,
    nome: 'Especialista',
    descricao:
      'Você obtém Especialização (veja o glossário de regras) em duas de suas perícias, à sua escolha, nas quais já seja proficiente. Atuação e Persuasão são recomendadas se você tiver proficiência nelas. No nível 9 de Bardo, você obtém Especialização em mais duas perícias nas quais já seja proficiente à sua escolha.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 2,
    nome: 'Pau pra Toda Obra',
    descricao:
      'Você pode adicionar metade do seu Bônus de Proficiência (arredondado para baixo) a qualquer teste de atributo que realizar que use uma perícia à qual não possua proficiência e que não use seu Bônus de Proficiência. Por exemplo, se você realizar um teste de Força (Atletismo) e não tiver proficiência em Atletismo, pode adicionar metade do seu Bônus de Proficiência ao teste.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 3,
    nome: 'Subclasse de Bardo',
    descricao:
      'Você adquire uma subclasse de Bardo à sua escolha. As subclasses Colégio da Bravura, Colégio da Dança, Colégio do Conhecimento e Colégio do Glamour estão detalhadas após a descrição desta classe. Uma subclasse é uma especialização que lhe concede características em determinados níveis de Bardo. Durante toda sua jornada, você adquire cada característica de sua subclasse que corresponda ao seu nível de Bardo ou inferior.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 4,
    nome: 'Aumento no Valor de Atributo',
    descricao:
      'Você adquire o talento Aumento no Valor de Atributo (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. Você adquire essa característica novamente nos níveis 8, 12 e 16 de Bardo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 5,
    nome: 'Fonte de Inspiração',
    descricao:
      'Você agora restaura todos os seus usos gastos de Inspiração de Bardo quando completa um Descanso Curto ou Longo. Além disso, você pode gastar um espaço de magia (nenhuma ação necessária) para recuperar um uso gasto de Inspiração de Bardo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 7,
    nome: 'Contra-Encantamento',
    descricao:
      'Você pode usar notas musicais ou palavras de poder para interromper efeitos que influenciam a mente. Se você ou uma criatura a até 9 metros de você falhar em uma salvaguarda contra um efeito que aplica as condições Amedrontado ou Enfeitiçado, você pode executar uma Reação para jogar novamente a salvaguarda, e a nova jogada tem Vantagem.',
    tipoAcao: 'Reação',
  },
  {
    classe: 'Bardo',
    nivel: 10,
    nome: 'Segredos Mágicos',
    descricao:
      'Você aprendeu segredos de várias tradições mágicas. Sempre que você alcançar um nível de Bardo (incluindo este nível) e o número de Magias Preparadas na tabela Características de Bardo aumentar, você pode escolher qualquer uma das novas magias preparadas da lista de magias de Bardo, Clérigo, Druida e Mago, e as magias escolhidas contam como magias de Bardo para você (veja a seção de cada classe para a respectiva lista de magias). Além disso, sempre que você substituir uma magia preparada para esta classe, pode trocá-la por uma magia dessas listas.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 18,
    nome: 'Inspiração Superior',
    descricao:
      'Quando você jogar Iniciativa, recupera usos gastos de Inspiração de Bardo até ter dois, se tiver menos do que isso.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 19,
    nome: 'Dádiva Épica',
    descricao:
      'Você adquire um talento Dádiva Épica (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. A Dádiva da Recordação de Magia é recomendada.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bardo',
    nivel: 20,
    nome: 'Palavras de Criação',
    descricao:
      'Você dominou duas das Palavras de Criação: as palavras de vida e morte. Portanto, você sempre tem as magias Palavra de Poder: Matar e Palavra de Poder: Salvar preparadas. Quando você conjura qualquer uma dessas magias, pode escolher uma segunda criatura que está a até 3 metros do primeiro alvo.',
    tipoAcao: 'Passiva / Estática',
  },
  // Bruxo — a célula "Magia de Pacto" (nível 1) na planilha vem com a
  // tabela "Características de Bruxo" inteira colada dentro do texto
  // (mesmo problema de extração já visto em Guerreiro/Bardo) —
  // removida aqui, mantendo o parágrafo de regra igual ao livro
  // (Cap. 3, p. 69-70, conferido célula a célula contra o PDF).
  {
    classe: 'Bruxo',
    nivel: 1,
    nome: 'Invocações Místicas',
    descricao:
      'Você descobriu Invocações Místicas, fragmentos de conhecimento proibido que lhe conferem uma habilidade mágica permanente ou outros ensinamentos. Você recebe uma invocação à sua escolha, como Pacto do Tomo. As invocações são descritas na seção "Opções de Invocações Místicas" mais adiante na descrição desta classe. Pré-requisitos. Se uma invocação tiver um pré-requisito, você deve atendê-lo para aprender essa invocação. Por exemplo, se uma invocação exigir que você seja um Bruxo de nível 5 ou superior, você pode selecionar a invocação quando alcançar o nível 5 de Bruxo. Substituindo e Recebendo outras Invocações. Ao alcançar um nível de Bruxo, você pode substituir uma de suas invocações por outra para a qual se qualifica. Você não pode substituir uma invocação se ela for um pré-requisito para outra invocação que você tenha. Ao alcançar certos níveis de Bruxo, você adquire mais invocações à sua escolha, conforme mostrado na coluna Invocações da tabela Características de Bruxo. Você não pode escolher a mesma invocação mais de uma vez, a menos que a descrição da invocação indique o contrário.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bruxo',
    nivel: 1,
    nome: 'Magia de Pacto',
    descricao:
      'Por meio de uma cerimônia oculta, você realizou um pacto com uma entidade misteriosa para obter poderes mágicos. Essa voz nas sombras é enigmática, mas a dádiva concedida por ela é clara: a habilidade de conjurar magias. Veja o capítulo 7 para as regras de conjuração. As informações a seguir explicam como aplicar essas regras às magias de Bruxo, que estão listadas mais adiante na descrição da classe. Truques. Você conhece dois truques de Bruxo à sua escolha. Prestidigitação Arcana e Raio Místico são recomendados. Ao alcançar um nível de Bruxo, você pode substituir um dos seus truques dessa característica por outro truque de Bruxo à sua escolha. Ao atingir os níveis 4 e 10 de Bruxo, você aprende mais um truque de Bruxo à sua escolha, conforme detalhado na coluna Truques da tabela Características de Bruxo. Espaços de Magia. A tabela Características de Bruxo mostra quantos espaços de magia você tem para conjurar suas magias de Bruxo de 1º a 5º círculo. A tabela também mostra o círculo desses espaços, todos do mesmo círculo. Você restaura todos os espaços de Magia de Pacto gastos ao completar um Descanso Curto ou Longo. Por exemplo, quando você é um Bruxo de nível 5, você tem dois espaços de magia de 3º círculo. Para conjurar a magia Raio de Bruxa de 1º círculo, você deve gastar um desses espaços e conjurá-la como uma magia de 3º círculo. Magias Preparadas de 1º Círculo ou Superior. Você prepara a lista de magias de 1º círculo ou superior que estão disponíveis para você conjurar com essa característica. Para começar, escolha duas magias de Bruxo de 1º círculo. Danação e Enfeitiçar Pessoa são recomendadas. O número de magias em sua lista aumenta à medida que você alcança níveis de Bruxo, conforme mostrado na coluna Magias Preparadas da tabela Características de Bruxo. Quando esse número aumentar, escolha magias adicionais de Bruxo até que o número de magias em sua lista corresponda ao número da tabela. As magias escolhidas devem ser de um círculo não superior mostrado na coluna círculo do Espaço da tabela para o seu nível. Quando você atinge o nível 6, por exemplo, você aprende uma nova magia de Bruxo, que pode ser de 1º a 3º círculo. Se outra característica de Bruxo lhe concede magias sempre preparadas, elas não contam para o número de magias que você pode preparar com essa característica, mas ainda são consideradas magias de Bruxo para você. Mudando Suas Magias Preparadas. Sempre que você ganha um nível de Bruxo, pode substituir uma magia da sua lista por outra magia de Bruxo elegível. Atributo de Conjuração. Carisma é o atributo de conjuração para suas magias de Bruxo. Foco de Conjuração. Você pode usar um Foco Arcano como um Foco de Conjuração para suas magias de Bruxo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bruxo',
    nivel: 2,
    nome: 'Astúcia Mágica',
    descricao:
      'Ao final de um rito esotérico que você pode realizar por 1 minuto, você recupera os espaços de magia das Magias de Pacto gastos em um número igual à metade da sua quantidade máxima (arredondado para cima). Você pode usar esta característica novamente após completar um Descanso Longo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bruxo',
    nivel: 3,
    nome: 'Subclasse de Bruxo',
    descricao:
      'Você adquire uma subclasse de Bruxo à sua escolha. As subclasses Patrono Arquifada, Patrono Celestial, Patrono O Grande Antigo e Patrono Ínfero estão detalhadas após a descrição desta classe. Uma subclasse é uma especialidade que concede a você características em determinados níveis de Bruxo. Durante toda sua jornada, você adquire cada uma das características de sua subclasse de seu nível de Bruxo ou menor.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bruxo',
    nivel: 4,
    nome: 'Aumento no Valor de Atributo',
    descricao:
      'Você adquire o talento Aumento no Valor de Atributo (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. Você adquire essa característica novamente nos níveis 8, 12 e 16 de Bruxo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bruxo',
    nivel: 9,
    nome: 'Contatar Patrono',
    descricao:
      'No passado, você entrava em contato com seu patrono por meio de intermediários. Agora, você pode se comunicar diretamente com ele. Você sempre tem a magia Contato Extraplanar preparada. Com esta característica, você pode conjurar a magia sem gastar um espaço de magia para entrar em contato com seu patrono, e você é bem-sucedido automaticamente na salvaguarda da magia. Você pode conjurar a magia com esta característica novamente após completar um Descanso Longo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bruxo',
    nivel: 11,
    nome: 'Arcana Mística',
    descricao:
      'Seu patrono lhe concede um segredo mágico chamado arcanum. Escolha uma magia de Bruxo de 6º círculo com este arcanum. Você pode conjurar sua magia arcanum uma vez sem gastar um espaço de magia, e novamente desta forma após completar um Descanso Longo. Conforme mostrado na tabela Características de Bruxo, você recebe outra magia de Bruxo à sua escolha que pode ser conjurada deste modo ao atingir os níveis de Bruxo 13 (magia de 7º círculo), 15 (magia de 8º círculo) e 17 (magia de 9º círculo). Você restaura todos os usos da sua Arcana Mística ao completar um Descanso Longo. Ao alcançar um nível de Bruxo, você pode substituir uma de suas magias de arcanum por outra magia de Bruxo do mesmo círculo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bruxo',
    nivel: 19,
    nome: 'Dádiva Épica',
    descricao:
      'Você adquire o talento Dádiva Épica (veja o capítulo 5) ou outro talento à sua escolha para o qual se qualifica. O talento Dádiva do Destino é recomendado.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bruxo',
    nivel: 20,
    nome: 'Mestre Místico',
    descricao:
      'Ao usar sua característica Astúcia Mágica, você restaura todos os seus espaços de magia gastos das suas Magias de Pacto.',
    // Coluna auto-classificada da planilha diz "Reação" — provável
    // falso positivo do heurístico (não é uma Reação de verdade, é
    // upgrade automático de Astúcia Mágica), mas mantido como veio,
    // sem editar à mão (campo não é lido por nenhum código hoje).
    tipoAcao: 'Reação',
  },
  // Mago — mesmo problema de extração já documentado (Guerreiro/Bardo/
  // Bruxo): 3 células tinham conteúdo de OUTRA parte do livro colado
  // dentro, cortado aqui mantendo só o parágrafo de regra real:
  // "Conjuração" (nv1) tinha a tabela de progressão inteira colada no
  // meio; "Acadêmico" (nv2) tinha o quadro lateral "Expandindo e
  // Substituindo um Livro de Magias" colado no fim (regra de
  // downtime opcional, fora do escopo de cálculo do app, não faz
  // falta pro motor); "Maestria de Magias" (nv18) tinha uma legenda de
  // ilustração solta no meio ("A rainha élfica Yolande..."); "Assinatura
  // Mágica" (nv20) tinha a lista de magias de Mago inteira (todos os 9
  // círculos) colada no fim. Também corrigido um espaço faltando em
  // "Subclasse de Mago" ("desta classe.Uma subclasse" → "desta
  // classe. Uma subclasse"), mesmo tipo de typo já corrigido no Patrono
  // Ínfero do Bruxo.
  {
    classe: 'Mago',
    nivel: 1,
    nome: 'Adepto de Ritual',
    descricao:
      'Você pode conjurar qualquer magia como um Ritual se essa magia tiver o marcador Ritual e a magia estiver em seu livro de magias. Você não precisa ter a magia preparada, mas deve ler o livro para conjurar uma magia deste modo.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 1,
    nome: 'Conjuração',
    descricao:
      'Como estudante de magia arcana, você aprendeu a conjurar magias. Veja o capítulo 7 para as regras sobre conjuração de magias. As informações abaixo detalham como você usa essas regras com magias de Mago, que aparecem na lista de magias de Mago mais adiante na descrição da classe. Truques. Você conhece três truques de Mago à sua escolha. Luz, Mãos Mágicas e Raio de Gelo são recomendados. Ao completar um Descanso Longo, você pode substituir um dos seus truques dessa característica por outro truque de Mago à sua escolha. Ao atingir os níveis 4 e 10 de Mago, você aprende mais um truque de Mago à sua escolha, conforme detalhado na coluna Truques da tabela Características de Mago. Livro de Magias. Seu aprendizado de mago culminou na criação de um livro único: seu livro de magias. É um objeto Minúsculo que pesa 1,5 quilo, contém 100 páginas e pode ser lido apenas por você ou por alguém que conjure Identificar. Você determina a aparência e os materiais do livro, como um tomo com bordas douradas ou uma coleção de pergaminhos amarrados com barbante. O livro contém as magias de 1º círculo ou superior que você conhece. Ele começa com seis magias de mago 1º círculo à sua escolha. Armadura Arcana, Detectar Magia, Mísseis Mágicos, Onda Trovejante, Queda Suave e Sono são recomendadas. Ao atingir um nível de Mago após o primeiro, adicione duas magias de Mago à sua escolha ao seu livro de magias. Cada uma dessas magias deve ser de um círculo para o qual você tenha espaços de magia, conforme detalhado na tabela Características de Mago. As magias são o ponto culminante da pesquisa arcana que você faz regularmente. Espaços de Magia. A tabela Características de Mago mostra quantos espaços de magia você tem para conjurar suas magias de 1º círculo ou superior. Você restaura todos os espaços gastos ao completar um Descanso Longo. Magias Preparadas de 1º Círculo ou Superior. Você prepara a lista de magias de 1º círculo ou superior que estão disponíveis para você conjurar com essa característica. Para isso, escolha quatro magias do seu livro de magias. As magias escolhidas devem ser de um círculo para o qual você tenha espaços de magia. O número de magias em sua lista aumenta à medida que você alcança níveis de Mago, conforme detalhado na coluna Magias Preparadas da tabela Características de Mago. Sempre que esse número aumentar, escolha magias adicionais de Mago até que o número de magias em sua lista corresponda ao número na tabela. As magias escolhidas devem ser de um círculo para o qual você possua espaços de magia. Por exemplo, se você é um Mago de nível 3, sua lista de magias preparadas, escolhidas do seu livro de magias, pode incluir seis magias de 1º ou 2º círculo, em qualquer combinação. Se outra característica de Mago lhe conceder magias que você sempre tem preparadas, essas magias não contam para o número de magias que você pode preparar com esta característica, mas essas magias, de outra forma, contam como magias de Mago para você. Mudando Suas Magias Preparadas. Ao completar um Descanso Longo, você pode alterar sua lista de magias preparadas, substituindo qualquer uma das magias por outras do seu livro de magias. Atributo de Conjuração. Inteligência é seu atributo de conjuração para suas magias de Mago. Foco de Conjuração. Você pode usar um Foco Arcano ou seu livro de magias como um Foco de Conjuração para suas magias de Mago.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 1,
    nome: 'Recuperação Arcana',
    descricao:
      'Você pode recuperar um pouco de sua energia mágica estudando seu livro de magias. Ao completar um Descanso Curto, você pode escolher recuperar espaços de magia gastos. Os espaços de magia podem ter um círculo combinado igual a não mais da metade do seu nível de Mago (arredondado para cima), e nenhum dos espaços pode ser de 6º círculo ou superior. Por exemplo, se você é um Mago de nível 4, pode recuperar um valor de até dois círculos de espaços de magia, recuperando um espaço de magia de 2º círculo ou dois espaços de magia de 1º círculo. Você pode usar esta característica novamente após completar um Descanso Longo.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 2,
    nome: 'Acadêmico',
    descricao:
      'Enquanto estudava magia, você também se especializou em outro campo de estudo. Escolha uma das seguintes perícias nas quais você tem proficiência: Arcanismo, História, Investigação, Medicina, Natureza ou Religião. Você tem Especialização na perícia escolhida.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 3,
    nome: 'Subclasse de Mago',
    descricao:
      'Você adquire uma subclasse de Mago à sua escolha. As subclasses Abjurador, Adivinhador, Evocador e Ilusionista estão detalhadas após a descrição desta classe. Uma subclasse é uma especialidade que concede a você características em determinados níveis de Mago. Durante toda sua jornada, você adquire cada uma das características de sua subclasse de seu nível de Mago ou menor.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 4,
    nome: 'Aumento no Valor de Atributo',
    descricao:
      'Você adquire o talento Aumento no Valor de Atributo (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. Você adquire essa característica novamente nos níveis 8, 12 e 16 de Mago.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 5,
    nome: 'Memorizar Magia',
    descricao:
      'Ao completar um Descanso Curto, você pode estudar seu livro de magias e substituir uma das magias de Mago de 1º círculo ou superior que você preparou para sua característica Conjuração por outra magia de 1º círculo ou superior do livro.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 18,
    nome: 'Maestria de Magias',
    descricao:
      'Você alcançou tal domínio sobre certas magias que pode conjurá-las à vontade. Escolha uma magia de 1º e uma de 2º círculo em seu livro de magias que tenham um tempo de conjuração de uma ação. Você sempre tem essas magias preparadas, e pode conjurá-las em seu círculo mais baixo sem gastar um espaço de magia. Para conjurar qualquer uma delas em um círculo superior, você deve gastar um espaço de magia. Ao completar um Descanso Longo, você pode estudar seu livro de magias e substituir uma dessas magias por uma magia elegível do mesmo círculo do livro.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 19,
    nome: 'Dádiva Épica',
    descricao:
      'Você adquire o talento Dádiva Épica (veja o capítulo 5) ou outro talento à sua escolha para o qual se qualifica. Dádiva da Recordação de Magia é recomendado.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Mago',
    nivel: 20,
    nome: 'Assinatura Mágica',
    descricao:
      'Escolha duas magias de 3º círculo em seu livro de magias como suas assinaturas mágicas. Você sempre tem essas magias preparadas e pode conjurá-las, cada uma delas, uma vez no 3º círculo sem gastar um espaço de magia. Ao realizar isso, você não pode conjurá-las deste modo novamente até completar um Descanso Curto ou Longo. Para conjurar uma das magias em um círculo superior, você deve gastar um espaço de magia.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  // Bárbaro (foco "Bárbaro — 5ª classe implementada", ver EmDevB.md).
  // 3 células tinham conteúdo colado de outra aba, removido ao
  // importar (mesmo padrão de limpeza já documentado acima pro
  // Guerreiro/Bardo, ver seção 8 do CLAUDE.md): "Maestria em Arma"
  // (nível 1) tinha a tabela "Características de Bárbaro" inteira
  // colada no meio; "Conhecimento Primordial" (nível 3) tinha as
  // colunas "Dano da Fúria/Maestria em Arma/Fúrias" coladas no meio;
  // "Campeão Primitivo" (nível 20) tinha a introdução da seção de
  // subclasses colada no final. Texto de regra em si conferido
  // também contra o Livro do Jogador (Cap. 3, p.51-53).
  {
    classe: 'Bárbaro',
    nivel: 1,
    nome: 'Fúria',
    descricao:
      'Você pode se imbuir com um poder primitivo chamado Fúria, uma força que lhe concede força e resiliência extraordinárias. Você pode entrar em Fúria como uma Ação Bônus, desde que não esteja vestindo armadura Pesada. Você pode entrar em Fúria o número de vezes indicado na coluna Fúrias da tabela Características de Bárbaro para seu nível de Bárbaro. Você recupera um uso gasto ao completar um Descanso Curto, e restaura todos os usos gastos ao completar um Descanso Longo. Enquanto ativa, sua Fúria segue as regras abaixo. Resistência a Dano. Você tem Resistência a dano Contundente, Cortante e Perfurante. Dano da Fúria. Quando você realiza um ataque com Força — seja com uma arma ou um Ataque Desarmado — e causar dano ao alvo, você recebe um bônus no dano, que aumenta conforme você adquire níveis como Bárbaro, conforme mostrado na coluna Dano da Fúria da tabela Características de Bárbaro. Vantagem com Força. Você tem Vantagem em testes de Força e salvaguardas de Força. Sem Concentração ou Magias. Você não pode manter a Concentração e não pode conjurar magias. Duração. A Fúria dura até o final do seu próximo turno, e encerra se você vestir armadura Pesada ou ter a condição Incapacitado. Se sua Fúria ainda estiver ativa no próximo turno, você pode estendê-la por mais um turno ao realizar uma das seguintes ações: Realizar uma jogada de ataque contra um inimigo. Forçar um inimigo a realizar uma salvaguarda. Executar uma Ação Bônus para estender sua Fúria. Cada vez que a Fúria é estendida, ela permanece até o final do seu próximo turno. Você pode manter uma Fúria por até 10 minutos.',
    tipoAcao: 'Ação Bônus',
  },
  {
    classe: 'Bárbaro',
    nivel: 1,
    nome: 'Defesa sem Armadura',
    descricao:
      'Enquanto você não estiver vestindo nenhuma armadura, sua Classe de Armadura base é igual a 10 mais seus modificadores de Destreza e Constituição. Você pode usar um Escudo e ainda receber este benefício.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 1,
    nome: 'Maestria em Arma',
    descricao:
      'Seu treinamento com armas permite que você utilize as propriedades de maestria com dois tipos de armas Corpo a Corpo Simples ou Marciais à sua escolha, como Machados Grandes e Machadinhas. Sempre que completar um Descanso Longo, você pode praticar movimentos com armas e alterar uma dessas escolhas de armas. Ao alcançar certos níveis de Bárbaro, você adquire a habilidade de usar as propriedades de maestria de mais tipos de armas, conforme mostrado na coluna Maestria em Armas da tabela Características de Bárbaro.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 2,
    nome: 'Ataque Imprudente',
    descricao:
      'Você pode descartar toda preocupação com a defesa para atacar com ferocidade intensificada. Ao realizar sua primeira jogada de ataque no seu turno, você pode decidir atacar de forma imprudente. Fazer isso lhe concede Vantagem em jogadas de ataque usando Força até o início do seu próximo turno, mas jogadas de ataque contra você também têm Vantagem durante esse tempo.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 2,
    nome: 'Sentido de Perigo',
    descricao:
      'Você adquire uma sensibilidade extraordinária de quando as coisas não estão como deveriam, o que lhe dá um benefício ao desviar de perigos. Você tem Vantagem em salvaguardas de Destreza, a menos que tenha a condição Incapacitado.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 3,
    nome: 'Conhecimento Primordial',
    descricao:
      'Você adquire proficiência em outra perícia à sua escolha da lista de perícias disponíveis para Bárbaros no nível 1. Além disso, enquanto sua Fúria estiver ativa, você pode canalizar poder primitivo ao tentar realizar certas tarefas. Sempre que realizar um teste de atributo usando uma das seguintes perícias, pode realizá-lo como um teste de Força, mesmo que normalmente utilize outro atributo: Acrobacia, Furtividade, Intimidação, Percepção ou Sobrevivência. Quando você usa essa habilidade, sua Força representa o poder primitivo fluindo em você, refinando sua agilidade, postura e sentidos.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 3,
    nome: 'Subclasse de Bárbaro',
    descricao:
      'Você adquire uma subclasse de Bárbaro à sua escolha. As subclasses Trilha da Árvore do Mundo, Trilha do Berserker, Trilha do Coração Selvagem e Trilha do Fanático estão detalhadas após a descrição desta classe. Uma subclasse é uma especialização que lhe concede características em determinados níveis de Bárbaro. Durante toda sua jornada, você adquire cada característica da sua subclasse que corresponda ao seu nível de Bárbaro ou inferior.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 4,
    nome: 'Aumento no Valor de Atributo',
    descricao:
      'Você adquire o talento Aumento no Valor de Atributo (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. Você adquire essa característica novamente nos níveis 8, 12 e 16 de Bárbaro.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 5,
    nome: 'Ataque Extra',
    descricao: 'Você pode atacar duas vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 5,
    nome: 'Movimento Rápido',
    descricao: 'Seu Deslocamento aumenta em 3 metros enquanto você não estiver usando Armadura Pesada.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Bárbaro',
    nivel: 7,
    nome: 'Bote Instintivo',
    descricao: 'Como parte da Ação Bônus que você realiza para entrar em Fúria, você pode se mover até metade do seu Deslocamento.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 7,
    nome: 'Instintos Primitivos',
    descricao: 'Seus instintos estão tão apurados que você tem Vantagem nas jogadas de Iniciativa.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 9,
    nome: 'Golpe Brutal',
    descricao:
      'Se você usar Ataque Imprudente, pode renunciar à Vantagem em uma jogada de ataque com Força à sua escolha no seu turno. A jogada de ataque escolhida não deve ter Desvantagem. Se a jogada de ataque atingir o alvo, este sofre 1d10 pontos de dano adicional do mesmo tipo causado pela arma ou Ataque Desarmado, e você pode causar um efeito de Golpe Brutal à sua escolha. Você tem as seguintes opções de efeito. Golpe Debilitador. O Deslocamento do alvo é reduzido em 4,5 metros até o início do seu próximo turno. Um alvo pode ser afetado por apenas um Golpe Debilitador de cada vez — o mais recente. Golpe Poderoso. O alvo é empurrado 4,5 metros diretamente para longe de você. Em seguida, você pode se mover até metade do seu Deslocamento diretamente em direção ao alvo sem provocar Ataques de Oportunidade.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 11,
    nome: 'Fúria Implacável',
    descricao:
      'Sua Fúria pode mantê-lo lutando, apesar de ferimentos graves. Se você atingir 0 Pontos de Vida enquanto sua Fúria estiver ativa e não morrer imediatamente, você pode realizar uma salvaguarda de Constituição CD 10. Em caso de sucesso, seus Pontos de Vida mudam para um número igual a duas vezes seu nível de Bárbaro. A cada vez que usar essa característica após a primeira, a CD aumenta em 5. Ao completar um Descanso Curto ou Longo, a CD volta para 10.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 13,
    nome: 'Golpe Brutal Fortalecido',
    descricao:
      'Você aperfeiçoou novas formas de atacar com ferocidade. Os seguintes efeitos agora estão entre suas opções de Golpe Brutal. Golpe Atordoante. O alvo tem Desvantagem na próxima salvaguarda que realizar e não pode realizar Ataques de Oportunidade até o início do seu próximo turno. Golpe Destruidor. Antes do início do seu próximo turno, a próxima jogada de ataque realizada por outra criatura contra o alvo recebe um bônus de +5. Uma jogada de ataque só pode receber um bônus de Golpe Destruidor por vez.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 15,
    nome: 'Fúria Persistente',
    descricao:
      'Ao jogar Iniciativa, você pode recuperar todos os usos gastos de Fúria. Após recuperar a Fúria deste modo, você não pode fazê-lo novamente até completar um Descanso Longo. Além disso, sua Fúria é tão feroz que agora dura 10 minutos sem a necessidade de estender a duração de rodada em rodada. Sua Fúria encerra se você estiver com a condição Inconsciente (não apenas Incapacitado) ou vestir armadura Pesada.',
    tipoAcao: 'Recurso limitado',
  },
  {
    classe: 'Bárbaro',
    nivel: 17,
    nome: 'Golpe Brutal Fortalecido',
    descricao:
      'O dano adicional de seu Golpe Brutal aumenta para 2d10 pontos. Além disso, você pode usar dois efeitos diferentes de Golpe Brutal sempre que utilizar esta característica.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 18,
    nome: 'Força Indomável',
    descricao:
      'Se o total de seu teste de Força ou de sua salvaguarda de Força for menor que seu valor de Força, você pode usar esse valor no lugar do resultado total.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 19,
    nome: 'Dádiva Épica',
    descricao:
      'Você adquire um talento Dádiva Épica (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. A Dádiva do Ataque Irresistível é recomendada.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Bárbaro',
    nivel: 20,
    nome: 'Campeão Primitivo',
    descricao:
      'Você incorpora o poder primitivo. Seus valores de Força e Constituição aumentam em 4, até um máximo de 25.',
    tipoAcao: 'Passiva / Estática',
  },
  // Paladino: célula "Conjuração" (nível 1) e "Destruição do Paladino"
  // (nível 2) vinham com a tabela de progressão colada dentro do
  // texto (mesmo problema já visto em Guerreiro/Bardo/Bruxo) — limpo
  // aqui, mantendo o parágrafo de regra intacto. Ver PENDENCIAS.md.
  {
    classe: 'Paladino',
    nivel: 1,
    nome: 'Conjuração',
    descricao:
      'Você aprendeu a conjurar magias por meio de oração e meditação. Veja o capítulo 7 para as regras sobre conjuração de magias. As informações abaixo detalham como você usa essas regras com as magias de Paladino, explicadas na lista de magias de Paladino mais adiante na descrição da classe. Espaços de Magia. A tabela Características de Paladino mostra quantos espaços de magia você tem para conjurar suas magias de 1º círculo ou superior. Você restaura todos os espaços gastos ao completar um Descanso Longo. Magias Preparadas de 1º Círculo ou Superior. Você prepara a lista de magias de 1º círculo ou superior que estão disponíveis para você conjurar com essa característica. Para começar, escolha duas magias de Paladino de 1º círculo. Destruição Cauterizante e Heroísmo são recomendadas. O número de magias em sua lista aumenta à medida que você atinge níveis de Paladino, conforme mostrado na coluna Magias Preparadas da tabela Características de Paladino. Sempre que esse número aumentar, escolha magias adicionais da lista de magias de Paladino até que o número de magias em sua lista corresponda ao número da tabela. As magias escolhidas devem ser de um círculo para o qual você possui espaços de magia. Por exemplo, se você é um Paladino de nível 5, sua lista de magias preparadas pode incluir seis magias de Paladino de 1º ou 2º círculo em qualquer combinação. Se outra característica de Paladino lhe der magias que você sempre tem preparadas, essas magias não contam para o número de magias que você pode preparar com esta característica, mas essas magias, de outra forma, contam como magias de Paladino para você. Mudando Suas Magias Preparadas. Sempre que completar um Descanso Longo, você pode substituir uma magia em sua lista por outra magia de Paladino para a qual você tem espaços de magia. Atributo de Conjuração. Carisma é seu atributo de conjuração para suas magias de Paladino. Foco de Conjuração. Você pode usar um Símbolo Sagrado como um Foco de Conjuração para suas magias de Paladino.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 1,
    nome: 'Maestria em Arma',
    descricao:
      'Seu treinamento com armas permite que você use as propriedades de maestria de dois tipos de armas à sua escolha com as quais você tem proficiência, como Azagaia e Espadas Longas. Sempre que completar um Descanso Longo, você pode alterar os tipos de armas que escolheu. Por exemplo, você pode mudar para usar as propriedades de maestria de Alabardas e Manguais.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 1,
    nome: 'Mãos Consagradas',
    descricao:
      'Seu toque abençoado pode aliviar feridas. Você tem uma reserva de poder de cura que reabastece ao completar um Descanso Longo. Com essa reserva, você pode recuperar um número total de Pontos de Vida igual a cinco vezes seu nível de Paladino. Como uma Ação Bônus, você toca uma criatura (que pode ser você mesmo) e extrair poder dessa reserva de cura para restaurar um número de Pontos de Vida para essa criatura, até o valor máximo restante na reserva. Você também pode gastar 5 Pontos de Vida dessa reserva de poder de cura para remover a condição Envenenado da criatura; esses pontos não restauram Pontos de Vida da criatura.',
    tipoAcao: 'Ação Bônus',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 2,
    nome: 'Destruição do Paladino',
    descricao:
      'Você sempre tem a magia Destruição Divina preparada. Além disso, você pode conjurá-la sem gastar um espaço de magia, não podendo conjurá-la dessa forma novamente antes de completar um Descanso Longo.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
    magiaFixaConcedida: { nomeMagia: 'Destruição Divina', usosGratisPorDescansoLongo: 1 },
  },
  {
    classe: 'Paladino',
    nivel: 2,
    nome: 'Estilo de Luta',
    descricao:
      'Você adquire um talento Estilo de Luta à sua escolha (veja também o capítulo 5). Em vez de escolher um desses talentos, você pode escolher a opção abaixo. Combatente Abençoado. Você aprende dois truques de Clérigo à sua escolha. Chama Sagrada e Orientação são recomendados. Os truques escolhidos contam como magias de Paladino para você, e Carisma é o atributo de conjuração para elas. Sempre que você atinge um nível de Paladino, pode substituir um desses truques por outro truque de Clérigo.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 3,
    nome: 'Canalizar Divindade',
    descricao:
      'Você pode canalizar energia divina diretamente dos Planos Externos, usando-a para causar efeitos mágicos. Você começa com um desses efeitos: Sentido Divino, descrito abaixo. Outras características de Paladino dão opções adicionais de efeito de Canalizar Divindade. Cada vez que você usa Canalizar Divindade desta classe, você escolhe qual efeito desta classe usar. Você pode usar Canalizar Divindade desta classe duas vezes e três vezes a partir do nível 11 de Paladino. Você recupera um uso gasto ao completar um Descanso Curto, e restaura todos os usos gastos ao completar um Descanso Longo. Se um efeito de Canalizar Divindade exigir uma salvaguarda, a CD é igual a CD para evitar magias da característica Conjuração desta classe. Sentido Divino. Como uma Ação Bônus, você pode abrir sua consciência para detectar Celestiais, Ínferos e Mortos-Vivos. Pelos próximos 10 minutos ou até você ter a condição Incapacitado, você sabe a localização de qualquer criatura desse tipo a até 18 metros de você e conhece o tipo de criatura. Dentro do mesmo raio, você também detecta a presença de qualquer lugar ou objeto que tenha sido consagrado ou profanado, como na magia Consagrar.',
    tipoAcao: 'Ação Bônus',
    statusImplementacao: 'placeholder-codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 3,
    nome: 'Subclasse de Paladino',
    descricao:
      'Você adquire uma subclasse de Paladino à sua escolha. As subclasses Juramento da Devoção, Juramento da Glória, Juramento de Vingança e Juramento dos Anciões estão detalhadas após a descrição desta classe. Uma subclasse é uma especialidade que lhe concede características em determinados níveis de Paladino. Durante toda sua jornada, você recebe cada uma das características de sua subclasse de seu nível de Paladino ou menor.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 4,
    nome: 'Aumento no Valor de Atributo',
    descricao:
      'Você adquire o talento Aumento no Valor de Atributo (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. Você adquire essa característica novamente nos níveis 8, 12 e 16 de Paladino.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 5,
    nome: 'Ataque Extra',
    descricao:
      'Você pode atacar duas vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 5,
    nome: 'Montaria Fiel',
    descricao:
      'Você pode pedir auxílio de uma montaria sobrenatural. Você sempre tem a magia Convocar Montaria preparada. Você também pode conjurar a magia uma vez sem gastar um espaço de magia, e restaura a capacidade de fazê-lo ao completar um Descanso Longo.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
    magiaFixaConcedida: { nomeMagia: 'Convocar Montaria', usosGratisPorDescansoLongo: 1 },
  },
  {
    classe: 'Paladino',
    nivel: 6,
    nome: 'Aura de Proteção',
    descricao:
      'Você irradia uma aura protetora e invisível em uma Emanação de 3 metros que se origina em você. A aura fica inativa em você, caso tenha a condição Incapacitado. Você e seus aliados na aura adquirem um bônus em salvaguardas igual ao seu modificador de Carisma (bônus mínimo de +1). Se outro Paladino estiver presente, uma criatura pode se beneficiar de apenas uma Aura de Proteção de cada vez; a criatura escolhe qual aura recebe enquanto estiver nela.',
    tipoAcao: 'Passiva / Estática',
    // Só o efeito no PRÓPRIO Paladino (ver sdd/sdd-paladino.md seção 9)
    // — aplicado direto nas 6 salvaguardas (`core/calculoPersonagem.ts`
    // `calcularSalvaguardas`). Simplificação conhecida: sempre ativa,
    // não desliga com a condição Incapacitado (app não rastreia
    // condições ativas no próprio personagem ainda).
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 9,
    nome: 'Repudiar Inimigos',
    descricao:
      'Como uma ação Usar Magia, você pode fazer um uso de Canalizar Divindade para subjugar inimigos com temor. Ao apresentar seu Símbolo Sagrado ou arma, você pode escolher um número de criaturas igual ao seu modificador de Carisma (no mínimo uma criatura) à sua vista e a até 18 metros de você. Cada alvo deve ser bem-sucedido em uma salvaguarda de Sabedoria ou tem a condição Amedrontado por 1 minuto ou até sofrer qualquer dano. Enquanto Amedrontado deste modo, um alvo pode realizar apenas uma das opções seguintes nos turnos dele: mover-se, executar uma ação ou executar uma Ação Bônus.',
    tipoAcao: 'Ação',
    // Gasta 1 uso do mesmo banco de Canalizar Divindade que Sentido
    // Divino (`CombatTab.tsx` `usarRepudiarInimigos`) — mostra a CD e o
    // nº máx. de alvos, mas a aplicação da condição Amedrontado nos
    // inimigos é manual (o app não tem ficha de inimigos na tela).
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 10,
    nome: 'Aura de Coragem',
    descricao:
      'Você e seus aliados têm Imunidade à condição Amedrontado enquanto estiverem em sua Aura de Proteção. Se um aliado Amedrontado entrar na aura, essa condição não tem efeito sobre esse aliado enquanto ele estiver na aura.',
    tipoAcao: 'Passiva / Estática',
    // O app nunca aplica condição nenhuma no próprio personagem
    // automaticamente (nem Amedrontado, nem outra) — todo efeito que
    // causaria uma condição vem de fora (magia/ataque de monstro),
    // resolvido na mesa. Sem nada pra checar essa imunidade, mesmo
    // caso de Aura Expandida (nível 18) — confirmado `textonly`, não
    // `placeholder-` (não é lacuna, é escopo confirmado).
    statusImplementacao: 'textonly',
  },
  {
    classe: 'Paladino',
    nivel: 11,
    nome: 'Golpes Radiantes',
    descricao:
      'Seus golpes agora imbuem poder sobrenatural. Ao atingir alvo com uma jogada de ataque usando uma arma Corpo a Corpo ou um Ataque Desarmado, o alvo sofre 1d8 pontos de dano Radiante adicionais.',
    tipoAcao: 'Passiva / Estática',
    // Sempre ativa, sem toggle — soma 1d8 automático no popup de dano
    // de qualquer ataque Corpo a Corpo/Desarmado que acertar (ver
    // `AcaoPanelContent.tsx` `rolarAtaque`, `AtaqueInfo.corpoACorpo`).
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 14,
    nome: 'Toque Restaurador',
    descricao:
      'Ao usar Mãos Consagradas em uma criatura, você também pode remover uma ou mais das seguintes condições da criatura: Amedrontado, Atordoado, Cego, Enfeitiçado, Paralisado ou Surdo. Você deve gastar 5 Pontos de Vida da reserva de cura de Mãos Consagradas para cada uma dessas condições que deseja remover; esses pontos não restauram Pontos de Vida para a criatura.',
    tipoAcao: 'Passiva / Estática',
    // Expande o popup de Mãos Consagradas (`MaosConsagradasModal.tsx`)
    // com mais 6 condições — mesmo mecanismo de desconto da reserva,
    // ver `core/maosConsagradas.ts`.
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Paladino',
    nivel: 18,
    nome: 'Aura Expandida',
    descricao: 'Sua Aura de Proteção agora é uma Emanação de 9 metros.',
    tipoAcao: 'Passiva / Estática',
    // Ver sdd/sdd-paladino.md seção 9: o app não modela efeito em
    // aliados, e pro próprio Paladino essa característica não muda
    // nada (ele já estava dentro do raio de 3m) — confirmado
    // `textonly` ao decupar Aura de Coragem (2026-10, mesmo raciocínio:
    // app não aplica condição nenhuma no personagem automaticamente).
    statusImplementacao: 'textonly',
  },
  {
    classe: 'Paladino',
    nivel: 19,
    nome: 'Dádiva Épica',
    descricao:
      'Você adquire o talento Dádiva Épica (veja o capítulo 5) ou outro talento à sua escolha para o qual se qualifica. Dádiva da Visão Verdadeira é recomendada.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 1,
    nome: 'Artes Marciais',
    descricao:
      'Sua prática de artes marciais lhe confere domínio de estilos de combate que usam seu Ataque Desarmado e armas de Monge, que incluem: • Armas Simples Corpo a Corpo • Armas Marciais Corpo a Corpo que tem a propriedade Leve Você adquire os seguintes benefícios enquanto estiver desarmado ou empunhando apenas armas de Monge e não estiver vestindo armadura ou empunhando um Escudo. Ataque Desarmado Adicional. Você pode realizar um Ataque Desarmado como uma Ação Bônus. Dado de Artes Marciais. Você pode jogar 1d6 ao invés do dano normal de seu Ataque Desarmado ou armas de Monge. Este dado muda à medida que você atinge níveis de Monge, conforme detalhado na coluna Artes Marciais da tabela Características de Monge. Ataques com Destreza. Você pode usar seu modificador de Destreza em vez de seu modificador de Força para as jogadas de ataque e dano de seus Ataques Desarmados e armas de Monge. Além disso, quando você usa a opção Empurrar ou Imobilizar do seu Ataque Desarmado, você pode usar seu modificador de Destreza em vez de seu modificador de Força para determinar a CD da salvaguarda.',
    tipoAcao: 'Ação Bônus',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 1,
    nome: 'Defesa sem Armadura',
    descricao:
      'Enquanto você não estiver vestindo armadura ou empunhando um Escudo, sua Classe de Armadura base é igual a 10 mais seus modificadores de Destreza e Sabedoria.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 2,
    nome: 'Foco do Monge',
    descricao:
      'Seu foco e treinamento marcial permitem que você aproveite uma reserva de energia extraordinária dentro de si. Essa energia é representada por Pontos de Foco. Seu nível de Monge determina o número de pontos que você tem, conforme detalhado na coluna Pontos de Foco da tabela Características de Monge. Você pode gastar esses pontos para melhorar ou impulsionar certas características de Monge. Você começa aprendendo três dessas características: Defesa Paciente, Passo do Vento e Torrente de Golpes, cada uma das quais é detalhada abaixo. Ao gastar um Ponto de Foco, ele não está disponível. Você restaura todos os usos gastos ao completar um Descanso Curto ou Longo. Algumas características que usam Pontos de Foco exigem que seu alvo realize uma salvaguarda. A CD da salvaguarda é igual a 8 mais seu modificador de Sabedoria e seu Bônus de Proficiência. Defesa Paciente. Você pode executar a ação Desengajar como uma Ação Bônus. Como alternativa, você pode gastar 1 Ponto de Foco para executar as ações Desengajar e Esquivar como uma Ação Bônus. Passo do Vento. Você pode executar a ação Correr como uma Ação Bônus. Como alternativa, você pode gastar 1 Ponto de Foco para executar as ações Desengajar e Correr como uma Ação Bônus, e sua distância de salto é dobrada durante o turno. Torrente de Golpes. Você pode gastar 1 Ponto de Foco para realizar dois Ataques Desarmados como uma Ação Bônus.',
    tipoAcao: 'Ação Bônus',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 2,
    nome: 'Metabolismo Incomum',
    descricao:
      'Ao jogar Iniciativa, você pode restaurar todos os Pontos de Foco gastos. Ao realizar isso, jogue seu dado de Artes Marciais e recupere um número de Pontos de Vida igual ao seu nível de Monge mais o valor jogado. Após usar essa característica, você não pode usá-la novamente até completar um Descanso Longo.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 2,
    nome: 'Movimento sem Armadura',
    descricao:
      'Seu Deslocamento aumenta em 3 metros enquanto você não vestir armadura ou empunhar um Escudo. Esse bônus aumenta quando você atinge certos níveis de Monge, conforme detalhado na tabela Características de Monge.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 3,
    nome: 'Defletir Ataques',
    descricao:
      'Ao ser atingido devido uma jogada de ataque e o dano dessa jogada incluir dano Contundente, Cortante ou Perfurante, você pode executar uma Reação para reduzir o dano total do ataque. A redução é igual a 1d10 mais seu modificador de Destreza e nível de Monge. Ao reduzir o dano a 0, você pode gastar 1 Ponto de Foco para redirecionar parte da força do ataque. Para isso, escolha uma criatura à vista a até 1,5 metro de você se o ataque for corpo a corpo, ou a até 18 metros se for à distância e sem Cobertura Total. Essa criatura deve ser bem-sucedida em uma salvaguarda de Destreza ou sofre dano igual a duas jogadas de seu dado de Artes Marciais mais seu modificador de Destreza. O dano é do mesmo tipo causado pelo ataque.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 3,
    nome: 'Subclasse de Monge',
    descricao:
      'Você adquire uma subclasse de Monge à sua escolha. As subclasses Combatente da Mão Espalmada, Combatente da Misericórdia, Combatente das Sombras e Combatente dos Elementos estão detalhadas após a descrição desta classe. Uma subclasse é uma especialidade que concede a você características em determinados níveis de Monge. Durante toda sua jornada, você adquire cada uma das características de sua subclasse de seu nível de Monge ou menor.',
    tipoAcao: 'Passiva / Estática',
  },
  {
    classe: 'Monge',
    nivel: 4,
    nome: 'Aumento no Valor de Atributo',
    descricao:
      'Você adquire o talento Aumento no Valor de Atributo (veja o capítulo 5) ou outro talento à sua escolha para o qual atenda os pré-requisitos. Você adquire essa característica novamente nos níveis 8, 12 e 16 de Monge.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 4,
    nome: 'Queda Lenta',
    descricao:
      'Você pode executar uma Reação ao estar em queda para reduzir qualquer dano recebido da queda em um valor igual a cinco vezes seu nível de Monge.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 5,
    nome: 'Ataque Extra',
    descricao:
      'Você pode atacar duas vezes, em vez de uma, sempre que executar a ação Atacar no seu turno.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 5,
    nome: 'Golpe Atordoante',
    descricao:
      'Uma vez por turno, ao acertar uma criatura com uma arma de Monge ou um Ataque Desarmado, você pode gastar 1 Ponto de Foco para tentar um golpe atordoante. O alvo deve realizar uma salvaguarda de Constituição. Se falhar, o alvo tem a condição Atordoado até o início do seu próximo turno. Em caso de sucesso, o Deslocamento do alvo é reduzido pela metade até o início do seu próximo turno, e a próxima jogada de ataque realizada contra o alvo antes disso tem Vantagem.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 6,
    nome: 'Golpes Potencializados',
    descricao:
      'Ao causar dano com seu Ataque Desarmado, você escolhe entre causar dano Energético ou seu tipo de dano normal.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 7,
    nome: 'Evasão',
    descricao:
      'Ao ser alvo de um efeito que permita uma salvaguarda de Destreza para receber apenas metade do dano, você não recebe dano em caso de sucesso e sofre apenas metade do dano se falhar. Você não se beneficia dessa característica se tem a condição Incapacitado.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 9,
    nome: 'Movimento Acrobático',
    descricao:
      'Enquanto não vestir armadura ou empunhar um Escudo, você adquire a capacidade de se mover no seu turno ao longo de superfícies verticais e por líquidos sem entrar em queda durante o movimento.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'textonly',
  },
  {
    classe: 'Monge',
    nivel: 10,
    nome: 'Foco Aprimorado',
    descricao:
      'Sua Defesa Paciente, Passo do Vento e Torrente de Golpes adquirem os seguintes benefícios. Defesa Paciente. Ao gastar um Ponto de Foco para usar Defesa Paciente, você adquire um número de Pontos de Vida Temporários igual a duas jogadas de seus dados de Artes Marciais. Passo do Vento. Ao gastar um Ponto de Foco para usar Passo do Vento, você pode escolher uma criatura voluntária a até 1,5 metro de si que seja Grande ou menor. Você move a criatura com você até o final do seu turno. O movimento da criatura não provoca Ataques de Oportunidade. Torrente de Golpes. Você pode gastar 1 Ponto de Foco para usar Torrente de Golpes e realizar três Ataques Desarmados em vez de dois.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 10,
    nome: 'Restauro Pessoal',
    descricao:
      'Por pura força de vontade, você pode remover uma das seguintes condições de si no final de cada um dos seus turnos: Amedrontado, Enfeitiçado ou Envenenado. Além disso, você não sofre níveis de Exaustão por não se alimentar e se hidratar.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'textonly',
  },
  {
    classe: 'Monge',
    nivel: 13,
    nome: 'Defletir Energia',
    descricao:
      'Agora você pode usar sua característica Defletir Ataques contra ataques que causam qualquer tipo de dano, não apenas Contundente, Cortante ou Perfurante.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 14,
    nome: 'Sobrevivente Disciplinado',
    descricao:
      'Sua disciplina física e mental lhe concede proficiência em todas as salvaguardas. Além disso, ao realizar uma salvaguarda e falhar, você pode gastar 1 Ponto de Foco para jogar novamente, e deve usar o novo resultado.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 15,
    nome: 'Foco Perfeito',
    descricao:
      'Ao jogar Iniciativa e não usar Metabolismo Incomum, você recupera Pontos de Foco gastos até ter 4, se tiver 3 ou menos.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 18,
    nome: 'Defesa Superior',
    descricao:
      'No início do seu turno, você pode gastar 3 Pontos de Foco para se fortalecer contra danos por 1 minuto ou até ter a condição Incapacitado. Durante esse período, você tem Resistência a todos os tipos de dano, exceto Energético.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 19,
    nome: 'Dádiva Épica',
    descricao:
      'Você adquire o talento Dádiva Épica (veja o capítulo 5) ou outro talento à sua escolha para o qual se qualifica. Dádiva do Ataque Irresistível é recomendada.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
  {
    classe: 'Monge',
    nivel: 20,
    nome: 'Corpo e Mente',
    descricao:
      'Você auto aperfeiçoou seu corpo e mente a novos patamares. Seus valores de Destreza e Sabedoria aumentam em 4, até no máximo 25.',
    tipoAcao: 'Passiva / Estática',
    statusImplementacao: 'codeimplementation',
  },
];

export const caracteristicasClasse: CaracteristicaClasse[] = [
  ...caracteristicasClasseOficiais,
  ...caracteristicasClassePsionico,
  ...caracteristicasClasseLadino,
];
