export const samples = [
  {url:import.meta.env.BASE_URL+'samples/dog.jpg', name:'Sunny', zh:'衔花的金毛犬', en:'Golden retriever holding a flower'},
  {url:import.meta.env.BASE_URL+'samples/cat.jpg', name:'Maple', zh:'望向窗外的橘猫', en:'Ginger cat looking up'},
  {url:import.meta.env.BASE_URL+'samples/kitten.jpg', name:'Pip', zh:'黑白小猫', en:'Black and white kitten'},
  {url:import.meta.env.BASE_URL+'samples/pup.jpg', name:'Scout', zh:'海边的边牧', en:'Border collie at the beach'}
]
export type Example = typeof samples[number]
