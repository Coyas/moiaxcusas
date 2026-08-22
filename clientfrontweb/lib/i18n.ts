export type Locale = 'pt' | 'en'

export const LOCALES: Locale[] = ['pt', 'en']

const dictionaries = {
  pt: {
    nav: {
      products: 'Produtos',
      cart: 'Carrinho',
      account: 'A minha conta',
      logout: 'Sair',
      login: 'Entrar',
    },
    footer: {
      rights: 'Todos os direitos reservados.',
    },
    home: {
      badge: 'O marketplace português de confiança',
      titleLine1: 'Descobre produtos',
      titleEm: 'que vais amar',
      subtitle: 'Qualidade, variedade e confiança num só lugar. Encontra tudo o que precisas, entregue diretamente na tua porta.',
      searchPlaceholder: 'Pesquisar produtos, marcas, categorias…',
      ctaProducts: 'Ver produtos',
      ctaRegister: 'Criar conta grátis',
      perk1Title: 'Envio rápido',
      perk1Desc: 'Entrega em todo o país com rastreamento em tempo real.',
      perk2Title: 'Pagamento seguro',
      perk2Desc: 'Os teus dados estão protegidos com encriptação de ponta a ponta.',
      perk3Title: 'Devoluções fáceis',
      perk3Desc: 'Não ficaste satisfeito? Devolve sem complicações em 30 dias.',
      perk4Title: 'Qualidade garantida',
      perk4Desc: 'Produtos verificados e avaliações reais de clientes.',
      categoriesTitle: 'Explorar por categoria',
      seeAll: 'Ver tudo →',
      featuredTitle: 'Em destaque',
      featuredSubtitle: 'Os produtos mais populares da semana',
      seeAllProducts: 'Ver todos →',
      noProducts: 'Nenhum produto disponível de momento.',
      whyTitle: 'Porquê escolher a MoiaxCusas?',
      whySubtitle: 'Criámos um marketplace pensado de raiz para a melhor experiência de compra online em Portugal.',
      ctaSectionTitle: 'Pronto para começar?',
      ctaSectionSubtitle: 'Regista-te gratuitamente e junta-te a milhares de clientes satisfeitos.',
      ctaSectionButton2: 'Explorar produtos',
    },
  },
  en: {
    nav: {
      products: 'Products',
      cart: 'Cart',
      account: 'My account',
      logout: 'Log out',
      login: 'Log in',
    },
    footer: {
      rights: 'All rights reserved.',
    },
    home: {
      badge: 'The Portuguese marketplace you can trust',
      titleLine1: 'Discover products',
      titleEm: "you'll love",
      subtitle: 'Quality, variety and trust in one place. Find everything you need, delivered straight to your door.',
      searchPlaceholder: 'Search products, brands, categories…',
      ctaProducts: 'Browse products',
      ctaRegister: 'Create free account',
      perk1Title: 'Fast shipping',
      perk1Desc: 'Nationwide delivery with real-time tracking.',
      perk2Title: 'Secure payment',
      perk2Desc: 'Your data is protected with end-to-end encryption.',
      perk3Title: 'Easy returns',
      perk3Desc: "Not satisfied? Return it hassle-free within 30 days.",
      perk4Title: 'Guaranteed quality',
      perk4Desc: 'Verified products and real customer reviews.',
      categoriesTitle: 'Browse by category',
      seeAll: 'See all →',
      featuredTitle: 'Featured',
      featuredSubtitle: "This week's most popular products",
      seeAllProducts: 'See all →',
      noProducts: 'No products available right now.',
      whyTitle: 'Why choose MoiaxCusas?',
      whySubtitle: 'We built a marketplace from the ground up for the best online shopping experience in Portugal.',
      ctaSectionTitle: 'Ready to get started?',
      ctaSectionSubtitle: 'Sign up for free and join thousands of happy customers.',
      ctaSectionButton2: 'Explore products',
    },
  },
} as const

export function getDictionary(locale: Locale) {
  return dictionaries[locale]
}
