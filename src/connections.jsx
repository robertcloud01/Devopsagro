import React from 'react';

const connections = [
  ['Satélites · Sentinel-2', 'Selecionar um limite de talhão validado e um intervalo de aquisição. Consultas por nuvens e downloads dependem do catálogo e do serviço de processamento escolhido.', 'Documentação Copernicus', 'https://documentation.dataspace.copernicus.eu/'],
  ['Satélites · Landsat', 'Identificar o produto e a coleção USGS adequados. Para download autenticado, habilitar o acesso da conta do operador no serviço correspondente.', 'Portal Landsat', 'https://www.usgs.gov/landsat-missions'],
  ['Drones · WebODM', 'Preparar uma instância de processamento, uma missão autorizada e um lote de imagens com metadados. Validar bandas e calibração antes de calcular índices.', 'Projeto WebODM', 'https://github.com/OpenDroneMap/WebODM'],
  ['Frota · telemetria do fabricante', 'Vincular o identificador do equipamento e obter autorização da propriedade junto ao fabricante. Validar o modelo, os sinais disponíveis e a frequência de atualização.', 'Portal de desenvolvedores Deere', 'https://developer.deere.com/'],
  ['Sensores · gateway MQTT', 'Identificar o gateway, o tópico autorizado, a grandeza, a unidade e a política de calibração. As credenciais do broker serão mantidas no serviço de ingestão.']
];

export default function Connections() {
  return <section className="connections"><h2>Integrações de campo</h2>
    <p>Consulte o que sua unidade precisa disponibilizar para o piloto.</p>
    {connections.map(([name,requirements,label,url])=><details key={name}>
      <summary><strong>{name}</strong><span>Não configurado</span></summary>
      <p>{requirements}</p>{url&&<a href={url} target="_blank" rel="noopener noreferrer">{label}</a>}
    </details>)}
  </section>;
}
