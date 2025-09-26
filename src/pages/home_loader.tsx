const DATA_SOURCE = 'https://api.sampleapis.com/coffee/hot'

type CoffeeRecipe = {
  id: number
  title: string
  description: string
  ingredients: string[]
}

export const loadHomeData = async (): Promise<CoffeeRecipe[]> => {
  const response = await fetch(DATA_SOURCE)

  if (!response.ok) {
    throw new Error('Não foi possível carregar os dados de café agora. Tente novamente mais tarde.')
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  const recipes: CoffeeRecipe[] = await response.json()

  return recipes.slice(0, 4)
}