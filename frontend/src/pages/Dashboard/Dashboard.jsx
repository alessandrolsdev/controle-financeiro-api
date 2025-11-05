// Arquivo: frontend/src/components/DoughnutChart/DoughnutChart.jsx
// (VERSÃO V3.4 - TOOLTIP INTELIGENTE QUE SEGUE O MOUSE)

import React from 'react';
import { Doughnut } from 'react-chartjs-2';
// 1. IMPORTAMOS O 'Tooltip' COMPLETO, E NÃO SÓ PARTES
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import './DoughnutChart.css';

// 2. REGISTRAMOS OS ELEMENTOS (COMO ANTES)
ChartJS.register(ArcElement, Tooltip, Legend);

// --- 3. A "MÁGICA": ENSINANDO O CHART.JS UM NOVO TRUQUE ---
// Nós criamos um "posicionador" customizado chamado 'mouseFollow'
Tooltip.positioners.mouseFollow = function(items, eventPosition) {
  /**
   * 'eventPosition' é a coordenada {x, y} exata do mouse.
   * Nós retornamos um novo {x, y} para onde a tooltip deve ser desenhada.
   */
  return {
    x: eventPosition.x,
    y: eventPosition.y + 15, // <-- O "pulo do gato": 15px ABAIXO do mouse
  };
};
// ---------------------------------------------------------

/**
 * @param {object[]} chartData - Array de { nome: string, valor: number, count: number }
 * @param {number} totalValue - O valor total para exibir no centro
 * @param {string} centerLabel - O texto do rótulo central
 */
function DoughnutChart({ chartData, totalValue, centerLabel }) {
  
  const colorsPalette = [
    '#FF7A00', // Laranja Voo
    '#00E08F', // Verde Esmeralda
    '#D400E6', // Magenta Dinâmico
    '#FFC107', '#20C997', '#6F42C1',
  ];

  const data = {
    labels: chartData.map(c => c.nome),
    datasets: [
      {
        data: chartData.map(c => c.valor),
        backgroundColor: chartData.map((_, i) => colorsPalette[i % colorsPalette.length]),
        borderColor: '#1C2B4A', 
        borderWidth: 3,
      },
    ],
  };
  
  const formatCurrency = (value) => {
    return (parseFloat(value) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  // --- 4. A CORREÇÃO FINAL NA TOOLTIP ---
  const options = {
    responsive: true,
    maintainAspectRatio: false, 
    cutout: '75%', 
    plugins: {
      legend: { display: false },
      tooltip: {
        // --- INÍCIO DA CORREÇÃO ---
        enabled: true, // Garante que a tooltip customizada está ligada
        position: 'mouseFollow', // <-- USA O NOSSO NOVO "TRUQUE"
        intersect: false, // Aparece ao passar perto
        
        // Alinha a "setinha" (caret) para cima, já que o box está abaixo
        yAlign: 'bottom', 
        
        // Cores (HEX puros, como já corrigimos)
        backgroundColor: '#0B1A33',
        titleColor: '#FFFFFF',
        bodyColor: '#FFFFFF',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        borderRadius: 8,
        padding: 10,
        displayColors: false,
        caretSize: 8, // O tamanho da "setinha"
        
        // --- A LÓGICA DE TEXTO (que já funcionava) ---
        callbacks: {
          label: (context) => {
            const item = chartData[context.dataIndex];
            if (!item) return '';

            const nome = item.nome;
            const valorFormatado = formatCurrency(item.valor);
            const contagem = item.count;
            const plural = contagem > 1 ? 'ões' : 'ão';
            
            return `${nome}: ${valorFormatado} (${contagem} transaç${plural})`;
          },
          title: () => null,
        },
      }
    },
    // Remove o "piscar" ao passar o mouse
    onHover: (event, chartElement) => {
      event.native.target.style.cursor = chartElement.length ? 'pointer' : 'default';
    }
  };
  // ----------------------------------------------------

  const formattedTotal = formatCurrency(totalValue);

  return (
    <div className="doughnut-chart-container">
      <div className="doughnut-chart-wrapper">
        {chartData && chartData.length > 0 && chartData.some(item => item.valor > 0) ? (
          <Doughnut data={data} options={options} />
        ) : (
          <div className="no-chart-data">
            <p>Sem dados para exibir.</p>
          </div>
        )}
        <div className="doughnut-center-text">
          <span className="total-amount">{formattedTotal}</span>
          <span className="label">{centerLabel}</span>
        </div>
      </div>
      <div className="chart-legend">
        {chartData && chartData.length > 0 ? (
          chartData.map((item, index) => (
            <div key={item.nome} className="legend-item">
              <span 
                className="legend-color" 
                style={{ backgroundColor: colorsPalette[index % colorsPalette.length] }}
              ></span>
              <span className="legend-label" style={{ color: colorsPalette[index % colorsPalette.length] }}>
                {item.nome}
              </span>
            </div>
          ))
        ) : (
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: 'var(--cor-texto-secundario)' }}></span>
            <span className="legend-label" style={{ color: 'var(--cor-texto-secundario)' }}>Nenhuma Categoria</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default DoughnutChart;