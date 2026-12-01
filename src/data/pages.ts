export const pageTitle = "Cer Molina Segura";

export interface SubPage {
  title: string;
  url: string;
}

export type Page = {
  title: string;
  url: string;
  children?: SubPage[];
};

export const pages: Page[] = [
  { title: "Inicio", url: `/` },
  { title: "Sobre nosotros", url: `/sobre-nosotros` },
  {
    title: "Adopciones",
    url: `/adopciones`,
    children: [
      { title: "Gatos en adopción", url: `/adopciones/gatos` },
      { title: "Adoptados", url: `/adopciones/adoptados` },
      { title: "Cómo adoptar", url: `/adopciones` },
    ],
  },
  { title: "Colonias felinas", url: `/colonias-felinas` },
  { title: "Voluntariado", url: `/voluntariado` },
  { title: "Hazte socio/a", url: `/socios` },
  { title: "Donaciones", url: `/donaciones` },
  { title: "Recursos", url: `/recursos` },
  { title: "Noticias", url: `/noticias` },
  { title: "Contacto", url: `/contacto` },
];

/** Enlaces legales que solo van en el pie. */
export const legalPages: SubPage[] = [{ title: "Privacidad", url: "/privacidad" }];
