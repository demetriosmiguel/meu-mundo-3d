import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/invoice-importer.js';

const { parseNfeXml, parseFreeTextToItems, detectMaterial, detectWeightGrams, detectColor } = globalThis.InvoiceParser;

const EXISTING = [
  { id: 'pla_preto', name: 'PLA Preto Eclipse (3D Lab)', type: 'PLA', color: '#1F2937', leftGrams: 400 },
  { id: 'petg_preto', name: 'PETG Preto Eclipse (3D Lab)', type: 'PETG', color: '#0F172A', leftGrams: 250 }
];

test('parseNfeXml: lê fornecedor, data, múltiplos filamentos, rateia frete e desmarca itens não-filamento', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <nfeProc><NFe><infNFe>
    <ide><dhEmi>2026-12-08T14:30:00-03:00</dhEmi></ide>
    <emit><xNome>3D LAB INDUSTRIA LTDA</xNome><xFant>3D Lab</xFant></emit>
    <det nItem="1"><prod>
      <xProd>Filamento PLA 1.75mm 1kg Preto Eclipse</xProd>
      <qCom>2.0000</qCom><vUnCom>70.00</vUnCom><vProd>140.00</vProd>
    </prod></det>
    <det nItem="2"><prod>
      <xProd>Filamento PETG 1.75mm 500g Ciano Turquesa</xProd>
      <qCom>1.0000</qCom><vUnCom>40.00</vUnCom><vProd>40.00</vProd>
    </prod></det>
    <det nItem="3"><prod>
      <xProd>Cola Bastao para Mesa 3D</xProd>
      <qCom>1.0000</qCom><vUnCom>20.00</vUnCom><vProd>20.00</vProd>
    </prod></det>
    <total><ICMSTot><vProd>200.00</vProd><vFrete>20.00</vFrete><vDesc>0.00</vDesc><vNF>220.00</vNF></ICMSTot></total>
  </infNFe></NFe></nfeProc>`;

  const res = parseNfeXml(xml, EXISTING);
  assert.equal(res.supplier, '3D Lab');
  assert.equal(res.dateIso, '2026-12-08');
  assert.equal(res.totalInvoice, 220);
  assert.equal(res.items.length, 3);

  // Item 1: PLA Preto 1kg x2, frete proporcional = 14 -> total 154 / 2kg = R$77/kg, casa com pla_preto
  assert.equal(res.items[0].selected, true);
  assert.equal(res.items[0].type, 'PLA');
  assert.equal(res.items[0].qty, 2);
  assert.equal(res.items[0].gramsPerRoll, 1000);
  assert.equal(res.items[0].priceKg, 77);
  assert.equal(res.items[0].targetFilId, 'pla_preto');

  // Item 2: PETG 500g Ciano -> novo rolo, frete proporcional = 4 -> total 44 / 0.5kg = R$88/kg
  assert.equal(res.items[1].selected, true);
  assert.equal(res.items[1].type, 'PETG');
  assert.equal(res.items[1].gramsPerRoll, 500);
  assert.equal(res.items[1].color, '#00E5FF');
  assert.equal(res.items[1].priceKg, 88);
  assert.equal(res.items[1].targetFilId, '');

  // Item 3: Cola bastao -> desmarcado por padrão
  assert.equal(res.items[2].selected, false);
});

test('parseFreeTextToItems: extrai itens de texto OCR/PDF de pedido Shopee/DANFE', () => {
  const ocrText = `
    PEDIDO SHOPEE - 09/12/2026
    Filamento PLA 1.75mm 1kg Preto Eclipse 3D Lab 2x R$ 74,90
    Filamento PETG 1kg Azul Royal R$ 82,50
    Valor Total da Nota: R$ 232,30
  `;
  const res = parseFreeTextToItems(ocrText, EXISTING, 'Foto / Cupom (OCR)');
  assert.equal(res.dateIso, '2026-12-09');
  assert.equal(res.totalInvoice, 232.3);
  assert.equal(res.items.length, 2);

  assert.equal(res.items[0].type, 'PLA');
  assert.equal(res.items[0].qty, 2);
  assert.equal(res.items[0].priceKg, 74.9);
  assert.equal(res.items[0].targetFilId, 'pla_preto');

  assert.equal(res.items[1].type, 'PETG');
  assert.equal(res.items[1].color, '#1D4ED8');
  assert.equal(res.items[1].priceKg, 82.5);
});

test('helpers detectam material, peso e cor corretamente', () => {
  assert.equal(detectMaterial('Filamento TPU Flex 1.75mm').type, 'TPU');
  assert.equal(detectWeightGrams('Carretel 250g Amarelo').toString(), '250');
  assert.equal(detectColor('PLA Verde Esmeralda').hex, '#16A34A');
});
