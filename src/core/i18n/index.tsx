import React from 'react'

const languages: { [key: string]: Array<() => Promise<any>> } = {}

export type LanguageDictionary = Record<string, string>

export const LanguageContext = React.createContext<LanguageDictionary>({} as LanguageDictionary)

export function addLanguages(langs: { [x: string]: () => Promise<any> }) {
    Object.keys(langs).forEach(key => {
        if(!languages[key]) languages[key] = []
        languages[key].push(langs[key])
    })
}

interface LazyLanguageProps {
    lang: string;
    [key: string]: any;
}

export const LazyLanguage = ({ lang, ...props }: LazyLanguageProps) => {
    const DynamicComponent = React.lazy(() =>
      Promise.all(languages[lang]
        .map(i => i()))
        .then(data => data.reduce((acc, curr) => ({ ...acc, ...curr.default }), {}))
        .then((data) => ({
            default: (innerProps: { children: string | number | bigint | boolean | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | React.ReactPortal | Promise<string | number | bigint | boolean | React.ReactPortal | React.ReactElement<unknown, string | React.JSXElementConstructor<any>> | Iterable<React.ReactNode> | null | undefined> | null | undefined }) => {
                return (
                    <LanguageContext.Provider value={data}>
                        {innerProps.children}
                    </LanguageContext.Provider>
                )
            },
        }))
    );
  
    return (
      <React.Suspense fallback={<div />}>
        <DynamicComponent children={undefined} {...props} />
      </React.Suspense>
    );
};

export const useLanguage = () => React.useContext(LanguageContext)
