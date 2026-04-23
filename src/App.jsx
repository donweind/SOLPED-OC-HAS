import React, { useState, useMemo, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, collection, doc, setDoc, onSnapshot, 
  query, serverTimestamp, writeBatch, getDocs, deleteDoc 
} from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { 
  Search, Clock, AlertCircle, CheckCircle2, Calendar, 
  User, FileText, Settings, LayoutDashboard, 
  Upload, Trash2, RefreshCw, Info, Tag, ClipboardCheck, FileSearch,
  Building2, Activity, ShoppingCart, PackageCheck,
  BrainCircuit, ShieldAlert, Users, Copy, CheckCircle, Construction
} from 'lucide-react';

// --- Configuración Firebase ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'solped-manager-global';

// --- BASE DE DATOS INTEGRADA (64 Registros Reales del Excel) ---
const INITIAL_RECORDS = [
  { id: "19268666", solped: "19268666", descripcion: "ALINEADOR LASER 6X5\" D/EJES AT-300D", fecha: "2026-02-02", fechaLib: "2026-02-02", precio: 11800, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XXX", estrLib: "GA", oc: "", has: "" },
  { id: "19277337", solped: "19277337", descripcion: "DIVISOR UNIV MECANICO N2 DIV58243134", fecha: "2026-02-03", fechaLib: "2026-03-02", precio: 7990, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19292580", solped: "19292580", descripcion: "SENSOR REFLEX A12012407 TIPPKEMPER", fecha: "2026-02-05", fechaLib: "2026-02-05", precio: 1600, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19329990", solped: "19329990", descripcion: "SERV. DE CAMBIO DE LUCERNARIA DE MP1", fecha: "2026-02-13", fechaLib: "2026-08-10", precio: 260000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "X", estrLib: "GA", oc: "", has: "" },
  { id: "19399928", solped: "19399928", descripcion: "SERV. CORRECTIVO DE FAB. DE REGADERA", fecha: "2026-02-23", fechaLib: "2026-02-25", precio: 8000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19409178-1", solped: "19409178", descripcion: "LUMINARIA LED WCNG P4 50K T3M MVOLT ZT", fecha: "2026-02-25", fechaLib: "2026-02-25", precio: 925.5, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "19/03/2026", has: "" },
  { id: "19409178-2", solped: "19409178", descripcion: "LUMINARIA LED WCNG P4 30K T3M MVOLT ZT", fecha: "2026-02-25", fechaLib: "2026-02-25", precio: 780.89, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19419071", solped: "19419071", descripcion: "POSICIONADOR V18346-2030460001 ABB", fecha: "2026-03-02", fechaLib: "2026-03-02", precio: 7173.28, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "GA", oc: "", has: "" },
  { id: "19427246", solped: "19427246", descripcion: "SERV. CALIBRACIÓN VALVULA - LINEA GAS", fecha: "2026-03-02", fechaLib: "2026-03-30", precio: 7000, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19427281", solped: "19427281", descripcion: "SERV. CALIB MED FLUJO ROSEMOUNT FIT 4310", fecha: "2026-03-02", fechaLib: "2026-04-18", precio: 8966.37, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19452197", solped: "19452197", descripcion: "SERV. SUPER. MTTO Y PRUEBAS ARRANQ. CALD", fecha: "2026-03-08", fechaLib: "2026-04-12", precio: 16600, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19452198", solped: "19452198", descripcion: "MTTO MAYOR DEL QUEMADOR LINEA DE GLP", fecha: "2026-03-08", fechaLib: "2026-03-30", precio: 13850, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19452199", solped: "19452199", descripcion: "SERV OTR Y TERMOGRAFIA A CILINDRO YANKEE", fecha: "2026-03-08", fechaLib: "2026-10-19", precio: 29500, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XXX", estrLib: "GA", oc: "", has: "" },
  { id: "19452200", solped: "19452200", descripcion: "SERV. TOPOGRA PAPELERO PARA CAJA ENTRADA", fecha: "2026-03-08", fechaLib: "2026-04-26", precio: 15000, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XXX", estrLib: "GA", oc: "", has: "" },
  { id: "19452201", solped: "19452201", descripcion: "SERV. DE MONTAJE Y CAMBIO CAJA DE ENTRAD", fecha: "2026-03-08", fechaLib: "2026-04-26", precio: 3800, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19452202", solped: "19452202", descripcion: "SERV. ALQUILER ARMADO DESARMAD ANDAMIOS", fecha: "2026-03-08", fechaLib: "2026-04-26", precio: 16000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19452284", solped: "19452284", descripcion: "SERV. DE DESMONTAJE DE ROTOR Y BASE", fecha: "2026-03-08", fechaLib: "2026-05-25", precio: 10000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19461648", solped: "19461648", descripcion: "SERV. SOLDAR TUBERIA INOX ING. BOMBA 05", fecha: "2026-03-10", fechaLib: "2026-04-21", precio: 3680, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19517570", solped: "19517570", descripcion: "SERV. INSPECCIÓN Y AUDITORIA TANQUES GLP", fecha: "2026-03-20", fechaLib: "2026-03-30", precio: 6300, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19557786-1", solped: "19557786", descripcion: "CUERPO JUNTA H84.212146 VOITH", fecha: "2026-03-26", fechaLib: "2026-03-26", precio: 7694.84, moneda: "EUR", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19557786-2", solped: "19557786", descripcion: "CUERPO JUNTA 501.070928 VOITH", fecha: "2026-03-26", fechaLib: "2026-03-26", precio: 4986.56, moneda: "EUR", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19558287", solped: "19558287", descripcion: "SERV. MTTO PREV. SUB ELECTRICA PP1", fecha: "2026-03-27", fechaLib: "2026-11-30", precio: 35000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "GA", oc: "", has: "" },
  { id: "19558984", solped: "19558984", descripcion: "SERV. MTTO PREV. SUB ELECTRICA PTAR", fecha: "2026-03-27", fechaLib: "2026-11-30", precio: 11000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19558986", solped: "19558986", descripcion: "SERV. MTTO PREV. PRINCIPAL SERV ELEC", fecha: "2026-03-27", fechaLib: "2026-11-30", precio: 55000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "GA", oc: "", has: "" },
  { id: "19558987", solped: "19558987", descripcion: "SERV. MTTO PREV. SUB 120 MP01 SERV ELEC", fecha: "2026-03-27", fechaLib: "2026-11-30", precio: 40000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "GA", oc: "", has: "" },
  { id: "19559484", solped: "19559484", descripcion: "ACTUADOR NEUMATICO A21-DA SOMAS", fecha: "2026-03-27", fechaLib: "2026-03-27", precio: 7429.46, moneda: "PEN", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "X", estrLib: "GA", oc: "", has: "" },
  { id: "19560603", solped: "19560603", descripcion: "SERV. MTTO PREV. SUB ELECTRICA 60 CALDER", fecha: "2026-03-29", fechaLib: "2026-11-30", precio: 32000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19566365", solped: "19566365", descripcion: "SERV. MTTO ADICIONALES EN CALDERA 1", fecha: "2026-03-31", fechaLib: "2026-04-12", precio: 5000, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19566366", solped: "19566366", descripcion: "SERV. PRUEBA HIDROSTATICA RECERTIFICACIÓ", fecha: "2026-03-31", fechaLib: "2026-03-31", precio: 35428, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "GA", oc: "", has: "" },
  { id: "19566368", solped: "19566368", descripcion: "SERV. INST. SENSORES DE FLAMA SIST. GLP", fecha: "2026-03-31", fechaLib: "2026-04-04", precio: 22000, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "GA", oc: "", has: "" },
  { id: "19566369", solped: "19566369", descripcion: "SERV. ADICIONAL SIST. GLP", fecha: "2026-03-31", fechaLib: "2026-04-04", precio: 9000, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19574292", solped: "19574292", descripcion: "PINTURA LATEX SATINADO RAL 9002", fecha: "2026-04-01", fechaLib: "2026-04-01", precio: 140, moneda: "PEN", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19574293", solped: "19574293", descripcion: "PINTURA POLIURETANO RAL 1015 JET", fecha: "2026-04-01", fechaLib: "2026-04-01", precio: 241.67, moneda: "PEN", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19574294-1", solped: "19574294", descripcion: "ANILLO O VOITH H01.076094", fecha: "2026-04-01", fechaLib: "2026-04-01", precio: 2218.36, moneda: "EUR", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19574294-2", solped: "19574294", descripcion: "MUELLE PRESION VOITH H83.070807", fecha: "2026-04-01", fechaLib: "2026-04-01", precio: 3713.17, moneda: "EUR", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19597730", solped: "19597730", descripcion: "TPM-CANALIZADO ENSACADORA PRENSA LODOS", fecha: "2026-04-06", fechaLib: "2026-04-21", precio: 10928.66, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19607957", solped: "19607957", descripcion: "SERV. REV. LOGICA DE CONTROL PCS POPE", fecha: "2026-04-07", fechaLib: "2026-04-25", precio: 113368.46, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XXX", estrLib: "GA", oc: "", has: "" },
  { id: "19608976", solped: "19608976", descripcion: "SERV. MANTTO 2A SOPLADORES BL01A", fecha: "2026-04-08", fechaLib: "2026-08-05", precio: 13500, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "GA", oc: "", has: "" },
  { id: "19608980", solped: "19608980", descripcion: "SERV. MANTTO 2A BL01B SOPLADORES", fecha: "2026-04-08", fechaLib: "2026-10-19", precio: 14850, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XXX", estrLib: "GA", oc: "", has: "" },
  { id: "19608984", solped: "19608984", descripcion: "SERV. MTTO PREV. TECLE 1 MANUAL 5TN", fecha: "2026-04-08", fechaLib: "2026-04-08", precio: 650, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "X", estrLib: "G8", oc: "", has: "" },
  { id: "19609448", solped: "19609448", descripcion: "SERV. MTTO 1 A TECLE 2 MANUAL 1TN", fecha: "2026-04-08", fechaLib: "2026-04-08", precio: 650, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "X", estrLib: "G8", oc: "", has: "" },
  { id: "19611475", solped: "19611475", descripcion: "TPM_SERV.CAMBIO FUELLES POLIN B10", fecha: "2026-04-08", fechaLib: "2026-04-08", precio: 2500, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "X", estrLib: "G8", oc: "", has: "" },
  { id: "19623774", solped: "19623774", descripcion: "SERV MTTO 1 A TECLE 3 MANUAL 5TN", fecha: "2026-04-10", fechaLib: "2026-04-10", precio: 650, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "X", estrLib: "G8", oc: "", has: "" },
  { id: "19623775", solped: "19623775", descripcion: "SERV. MTTO 1 A TECLE 4 MANUAL 1TN", fecha: "2026-04-10", fechaLib: "2026-04-10", precio: 650, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "X", estrLib: "G8", oc: "", has: "" },
  { id: "19623776", solped: "19623776", descripcion: "SERV. MTTO 1 A TECLE 5 MANUAL 7.5 TN", fecha: "2026-04-10", fechaLib: "2026-04-10", precio: 1900, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19623777", solped: "19623777", descripcion: "SERV. MTTO 1 A TECLE 6 MANUAL 3.5 TN", fecha: "2026-04-10", fechaLib: "2026-04-10", precio: 1300, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19623780", solped: "19623780", descripcion: "SERV. MTTO 1 A POLIPASTO YALE 7.5TON", fecha: "2026-04-10", fechaLib: "2026-04-10", precio: 1900, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19626656", solped: "19626656", descripcion: "P-TPM-SERV.IZAJE ROTOR PULPER PP1", fecha: "2026-04-10", fechaLib: "2026-04-10", precio: 23793, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19644989", solped: "19644989", descripcion: "SERV.INST. LINEA NEUMATICA MEZANINNE MP1", fecha: "2026-04-13", fechaLib: "2026-04-18", precio: 15532.71, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "19/04/2026", has: "" },
  { id: "19647950", solped: "19647950", descripcion: "MANTTO UNIDAD RECTIFICADORA C3", fecha: "2026-04-14", fechaLib: "2027-01-05", precio: 8000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19647954", solped: "19647954", descripcion: "SERV. DE DESESTIVADO DE RODILLOS", fecha: "2026-04-14", fechaLib: "2026-04-14", precio: 25000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19649040", solped: "19649040", descripcion: "SERV. DE IZAJE DE ROTOR DE PULPER", fecha: "2026-04-14", fechaLib: "2026-05-25", precio: 5000, moneda: "USD", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19652569", solped: "19652569", descripcion: "SUPER REMOVEDOR DE HERRUMBRE NO 338", fecha: "2026-04-14", fechaLib: "2026-04-14", precio: 47.24, moneda: "USD", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19664792", solped: "19664792", descripcion: "MANOMETRO PATRON CPG 1500 -1 A 40BAR", fecha: "2026-04-15", fechaLib: "2026-04-15", precio: 4944, moneda: "PEN", solicitante: "301_017", tipo: "REPUESTO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19689241", solped: "19689241", descripcion: "TECLE MANUAL 10TON ACCIONAMIENTO CADENA", fecha: "2026-04-17", fechaLib: "2026-04-17", precio: 1972.45, moneda: "USD", solicitante: "301_017", tipo: "REPUESTO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19689888", solped: "19689888", descripcion: "SERV. FABR. DE SOPORTES DE RIEL ENCAPSUL", fecha: "2026-04-17", fechaLib: "2026-04-17", precio: 7000, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19698159", solped: "19698159", descripcion: "SERV. MTTO CORRECTIVO DAMPER", fecha: "2026-04-19", fechaLib: "2026-04-19", precio: 2700, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "", estrLib: "G8", oc: "", has: "" },
  { id: "19698164", solped: "19698164", descripcion: "SERV. FAB. DE BOCINAS Y COMPUERTAS DAMPE", fecha: "2026-04-19", fechaLib: "2026-04-19", precio: 2700, moneda: "PEN", solicitante: "301_017", tipo: "SERVICIO", indLib: "X", estLib: "", estrLib: "G8", oc: "", has: "" },
  { id: "19711564", solped: "19711564", descripcion: "BOMBA CENTRIFUGA ACP50-200.8S ANDRITZ", fecha: "2026-04-20", fechaLib: "2026-04-20", precio: 4332, moneda: "EUR", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "X", estrLib: "G9", oc: "", has: "" },
  { id: "19712832", solped: "19712832", descripcion: "MANOMETRO SELLO PAPELERO 58441032", fecha: "2026-04-20", fechaLib: "2026-04-20", precio: 1535, moneda: "PEN", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19712834", solped: "19712834", descripcion: "CONTACTOR 3RT2636-1NF35 SIEMENS", fecha: "2026-04-20", fechaLib: "2026-04-20", precio: 375.29, moneda: "USD", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "XX", estrLib: "G9", oc: "", has: "" },
  { id: "19713228", solped: "19713228", descripcion: "NIVEL ALUMINIO 24\"", fecha: "2026-04-20", fechaLib: "2026-04-20", precio: 47.03, moneda: "PEN", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "", estrLib: "G8", oc: "", has: "" },
  { id: "19713232", solped: "19713232", descripcion: "CHUMACERA MOV EJE P2B-DLM-203 2-3/16\"", fecha: "2026-04-20", fechaLib: "2026-04-20", precio: 529.98, moneda: "USD", solicitante: "301_017", tipo: "REPUESTO", indLib: "2", estLib: "XXX", estrLib: "G9", oc: "", has: "" },
  { id: "19723554", solped: "19723554", descripcion: "BEBIDAS REHIDRATANTES INFRAESTRUCTURA", fecha: "2026-04-22", fechaLib: "2026-04-22", precio: 1338.32, moneda: "PEN", solicitante: "301_017", tipo: "REPUESTO", indLib: "X", estLib: "", estrLib: "G8", oc: "", has: "" }
];

// --- LÓGICA SAP (Firma por Patrón - V10) ---
const getSapStatusInfo = (estr, ind, estad) => {
  const e = estr?.toString().toUpperCase().trim() || "";
  const i = ind?.toString().toUpperCase().trim() || "";
  const s = estad?.toString().toUpperCase().trim() || "";

  let libStatus = { lib1: "N.A", lib2: "N.A", lib3: "N.A", lib4: "N.A" };

  if (i === '2') {
    return { status: "COMPLETO", progress: 100, missing: "PROCESO OK", color: "emerald", libStatus: { lib1: "OK", lib2: "OK", lib3: "OK", lib4: "OK" } };
  }

  if (e === 'GA') {
    libStatus = { lib1: "PENDIENTE", lib2: "PENDIENTE", lib3: "PENDIENTE", lib4: "PENDIENTE" };
    if (i === 'X' && s === "") return { status: "Pendiente (0%)", progress: 0, missing: "Jefe de Área", color: "rose", libStatus };
    if (i === 'X' && s === "X") return { status: "En curso (25%)", progress: 25, missing: "Gerente Manto", color: "blue", libStatus: { ...libStatus, lib1: "OK" } };
    if (i === 'X' && s === "XX") return { status: "En curso (50%)", progress: 50, missing: "Gerente Planta", color: "amber", libStatus: { ...libStatus, lib1: "OK", lib2: "OK" } };
    if (i === 'X' && s === "XXX") return { status: "Crítico (75%)", progress: 75, missing: "Gerente de Operaciones", color: "orange", libStatus: { ...libStatus, lib1: "OK", lib2: "OK", lib3: "OK" } };
  }

  if (e === 'G9') {
    libStatus = { lib1: "PENDIENTE", lib2: "PENDIENTE", lib3: "PENDIENTE", lib4: "N.A" };
    if (i === 'X' && s === "") return { status: "Pendiente (0%)", progress: 0, missing: "Jefe de Área", color: "rose", libStatus };
    if (i === 'X' && s === "X") return { status: "En curso (33%)", progress: 33, missing: "Gerente Manto", color: "blue", libStatus: { ...libStatus, lib1: "OK" } };
    if (i === 'X' && (s === "XX" || s === "XXX")) return { status: "Última firma (66%)", progress: 66, missing: "Gerente Planta", color: "orange", libStatus: { ...libStatus, lib1: "OK", lib2: "OK" } };
  }

  if (e === 'G8') {
    libStatus = { lib1: "PENDIENTE", lib2: "N.A", lib3: "N.A", lib4: "N.A" };
    if (i === 'X') return { status: "Pendiente (0%)", progress: 0, missing: "Jefe de Área", color: "rose", libStatus };
  }

  return { status: "Revisión", progress: 5, missing: "Por Definir", color: "slate", libStatus };
};

const App = () => {
  const [user, setUser] = useState(null);
  const [data, setData] = useState(INITIAL_RECORDS);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [copyFeedback, setCopyFeedback] = useState(null);
  
  const [filterStatus, setFilterStatus] = useState('TODOS');
  const [filterCategoria, setFilterCategoria] = useState('TODOS'); 
  const [filterLiberador, setFilterLiberador] = useState('TODOS'); 
  
  const [lastUpdated, setLastUpdated] = useState(new Date('2026-04-23T06:51:17'));

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) { console.error("Auth error:", error); }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const solpedRef = collection(db, 'artifacts', appId, 'public', 'data', 'solpeds');
    const q = query(solpedRef);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const items = [];
        snapshot.forEach((doc) => {
          const d = doc.data();
          items.push({ id: doc.id, ...d });
        });
        setData(items);
      }
      setLoading(false);
    }, () => setLoading(false));
    return () => unsubscribe();
  }, [user]);

  const processedData = useMemo(() => {
    const now = new Date();
    return data.map(item => {
      let diffDays = 0;
      let isReleased = item.indLib === '2';
      
      // LÓGICA DE FECHAS: Fecha Solp vs Fecha de liberación (o hoy)
      if (item.fecha) {
        const start = new Date(item.fecha);
        const end = (isReleased && item.fechaLib) ? new Date(item.fechaLib) : now;
        if (!isNaN(start) && !isNaN(end)) {
          const diffTime = Math.abs(end - start);
          diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }
      }
      
      let etapa = "SOLPED";
      if (item.has && item.has !== "") etapa = "HAS";
      else if (item.oc && item.oc !== "") etapa = "OC";

      const sapLogic = getSapStatusInfo(item.estrLib, item.indLib, item.estLib);
      
      return {
        ...item,
        dias: diffDays,
        avance: sapLogic.progress,
        sapStatus: sapLogic.status,
        missingPerson: sapLogic.missing,
        statusColor: sapLogic.color,
        etapa: etapa,
        libVisuals: sapLogic.libStatus,
        statusGeneral: sapLogic.progress === 100 ? 'LIBERADO' : 'PENDIENTE'
      };
    });
  }, [data]);

  const filteredData = processedData.filter(item => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = (item.solped?.toLowerCase().includes(term)) || (item.oc?.toLowerCase().includes(term)) || (item.descripcion?.toLowerCase().includes(term));
    const matchesStatus = filterStatus === 'TODOS' || item.statusGeneral === filterStatus;
    const matchesEtapa = filterCategoria === 'TODOS' || item.etapa === filterCategoria;
    const matchesLiberador = filterLiberador === 'TODOS' || item.missingPerson?.toUpperCase() === filterLiberador.toUpperCase();
    return matchesSearch && matchesStatus && matchesEtapa && matchesLiberador;
  });

  const stats = {
    total: processedData.length,
    pendientes: processedData.filter(d => d.statusGeneral === 'PENDIENTE').length,
    avgDays: Math.round(processedData.filter(d => d.statusGeneral === 'PENDIENTE').reduce((acc, curr) => acc + curr.dias, 0) / (processedData.filter(d => d.statusGeneral === 'PENDIENTE').length || 1))
  };

  const chartData = useMemo(() => {
      const counts = {};
      processedData.filter(d => d.statusGeneral === 'PENDIENTE').forEach(d => {
          counts[d.missingPerson] = (counts[d.missingPerson] || 0) + 1;
      });
      return Object.keys(counts).map(key => ({ name: key, count: counts[key] })).sort((a,b) => b.count - a.count);
  }, [processedData]);

  const handleCopy = (text) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      setCopyFeedback(`Copiado: ${text}`);
      setTimeout(() => setCopyFeedback(null), 2000);
    } catch (err) { console.error(err); }
    document.body.removeChild(textArea);
  };

  const getProgressColor = (percent) => {
    if (percent === 100) return 'bg-emerald-500';
    if (percent >= 75) return 'bg-orange-500';
    if (percent >= 50) return 'bg-amber-400';
    if (percent >= 25) return 'bg-blue-500';
    return 'bg-rose-500';
  };

  const getProgressTextColor = (percent) => {
    if (percent === 100) return 'text-emerald-700';
    if (percent >= 75) return 'text-orange-700';
    if (percent >= 50) return 'text-amber-700';
    if (percent >= 25) return 'text-blue-700';
    return 'text-rose-700';
  };

  if (loading) return <div className="h-screen w-full flex items-center justify-center bg-white"><RefreshCw className="animate-spin text-blue-600" size={42} /></div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-sans text-slate-900">
      
      {/* Navbar Superior PRO */}
      <nav className="bg-white border-b sticky top-0 z-50 px-6 h-14 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-1.5 rounded-lg text-white shadow-md"><Activity size={18} /></div>
            <div>
              <h1 className="font-bold text-[13px] tracking-tight uppercase leading-none">SOLPED / OC / HAS</h1>
              <p className="text-[9px] font-bold text-blue-600 uppercase tracking-widest mt-0.5">Control Logístico Corporativo</p>
            </div>
          </div>
          <div className="hidden lg:flex items-center bg-slate-50 p-1 rounded-lg border border-slate-200">
            <NavTab label="Dashboard" active={view === 'dashboard'} onClick={() => setView('dashboard')} icon={<LayoutDashboard size={13}/>} />
            <NavTab label="Sincronizar" active={view === 'admin'} onClick={() => setView('admin')} icon={<Settings size={13}/>} />
            <NavTab label="Converter" active={view === 'converter'} onClick={() => setView('converter')} icon={<BrainCircuit size={13}/>} />
          </div>
        </div>
        <div className="text-right flex flex-col items-end">
            <span className="text-[8px] text-slate-400 font-black uppercase tracking-tighter">Última carga:</span>
            <span className="text-[11px] font-bold text-slate-700">{lastUpdated.toLocaleString('es-PE')}</span>
        </div>
      </nav>

      {copyFeedback && (
          <div className="fixed top-20 right-8 z-[100] bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold animate-in fade-in slide-in-from-right-4 shadow-2xl flex items-center gap-2 border border-slate-700">
              <CheckCircle size={14} className="text-emerald-400" /> {copyFeedback}
          </div>
      )}

      <main className="max-w-[1600px] mx-auto px-6 py-6">
        
        {view === 'dashboard' ? (
          <div className="animate-in fade-in duration-700">
            
            {/* KPIs COMPACTOS Y GRÁFICA INTERACTIVA */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8 items-stretch">
              
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MiniKpiCard label="Requerimientos" value={stats.total} icon={<FileText size={18}/>} color="blue" />
                <MiniKpiCard label="Pendientes" value={stats.pendientes} icon={<AlertCircle size={18}/>} color="rose" percentage={`${Math.round((stats.pendientes/stats.total)*100 || 0)}%`} />
                <MiniKpiCard label="Demora Promedio" value={`${stats.avgDays} d`} icon={<Clock size={18}/>} color="amber" />
                <div className="bg-white rounded-2xl border p-4 shadow-sm flex flex-col justify-center border-l-4 border-l-emerald-500">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Sistema</span>
                    <div className="flex items-center gap-2 mt-1">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-xs font-bold text-slate-700 uppercase">Online V11</span>
                    </div>
                </div>
              </div>

              <div className="lg:col-span-3 bg-white rounded-2xl border p-4 shadow-sm flex flex-col">
                <div className="flex items-center gap-2 mb-3">
                    <Users size={14} className="text-slate-400" />
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">(Liberaciones Pendientes)</span>
                </div>
                <div className="flex-1 min-h-[140px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 30, top: 0, bottom: 0 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" tick={{fontSize: 9, fontWeight: 800, fill: '#64748b'}} width={110} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{fontSize: 10, borderRadius: 12, border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} cursor={{fill: '#f1f5f9'}} />
                            <Bar 
                                dataKey="count" 
                                radius={[0, 6, 6, 0]} 
                                barSize={16}
                                onClick={(data) => setFilterLiberador(data.name)}
                                className="cursor-pointer"
                            >
                                {chartData.map((entry, index) => (
                                    <Cell key={index} fill={index === 0 ? '#f43f5e' : '#3b82f6'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* FILTROS SMART */}
            <div className="bg-white rounded-2xl border p-4 mb-6 shadow-sm flex flex-col gap-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="relative flex-1 max-w-xl">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input type="text" placeholder="Buscar por SOLPED, OC o Descripción..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all shadow-inner" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl shadow-inner border border-slate-200">
                    <EtapaButton label="Todo" active={filterCategoria === 'TODOS'} icon={<Activity size={10}/>} onClick={() => setFilterCategoria('TODOS')} />
                    <EtapaButton label="Solpeds" active={filterCategoria === 'SOLPED'} icon={<FileText size={10}/>} onClick={() => setFilterCategoria('SOLPED')} />
                    <EtapaButton label="O. Compras" active={filterCategoria === 'OC'} icon={<ShoppingCart size={10}/>} onClick={() => setFilterCategoria('OC')} />
                    <EtapaButton label="H. Servicios" active={filterCategoria === 'HAS'} icon={<PackageCheck size={10}/>} onClick={() => setFilterCategoria('HAS')} />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100">
                <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mr-2 flex items-center gap-1"><Users size={12}/> Bloqueos:</span>
                    <FilterPill label="Todos" active={filterLiberador === 'TODOS'} onClick={() => setFilterLiberador('TODOS')} />
                    <FilterPill label="Jefe Área" active={filterLiberador === 'Jefe de Área'} onClick={() => setFilterLiberador('Jefe de Área')} />
                    <FilterPill label="Gte Manto" active={filterLiberador === 'Gerente Manto'} onClick={() => setFilterLiberador('Gerente Manto')} />
                    <FilterPill label="Gte Planta" active={filterLiberador === 'Gerente Planta'} onClick={() => setFilterLiberador('Gerente Planta')} />
                    <FilterPill label="Gte Operaciones" active={filterLiberador === 'Gerente de Operaciones'} onClick={() => setFilterLiberador('Gerente de Operaciones')} />
                </div>
                <FilterGroup label="Estado" opts={['TODOS', 'PENDIENTE', 'LIBERADO']} val={filterStatus} set={setFilterStatus} />
              </div>
            </div>

            {/* TABLA DE GESTIÓN VISUAL */}
            <div className="bg-white rounded-3xl border shadow-xl overflow-hidden border-slate-200">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[9px] uppercase font-black text-slate-400 tracking-widest border-b border-slate-100">
                      <th className="px-6 py-4">Solicitud de pedido</th>
                      <th className="px-6 py-4 w-[25%]">Denominación del Servicio</th>
                      <th className="px-6 py-4">Etapa / Estrat</th>
                      <th className="px-6 py-4 text-center">Estado Firma (%)</th>
                      <th className="px-6 py-4 text-center">Jefe Á. / Gte Man. / Gte Pla. / Gte Ope.</th>
                      <th className="px-6 py-4 text-center">Demora</th>
                      <th className="px-6 py-4 text-right">Monto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-[12px]">
                    {filteredData.map(item => (
                      <tr key={item.id} className="hover:bg-blue-50/20 transition-all group">
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-0.5">
                            <span 
                                onDoubleClick={() => handleCopy(item.solped)}
                                className="font-bold text-slate-800 text-[13px] tracking-tighter cursor-copy hover:text-blue-600 transition-colors"
                                title="Doble clic para copiar SOLPED"
                            >
                                {item.solped || 'S/ SOLPED'}
                            </span>
                            <div className="flex flex-wrap gap-1 mt-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                                {item.oc && <span className="text-[8px] bg-blue-50 text-blue-600 px-1 py-0.5 rounded font-bold border border-blue-100 uppercase">OC: {item.oc}</span>}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-700 leading-tight line-clamp-2 uppercase text-[11px]" title={item.descripcion}>{item.descripcion}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[8px] font-black bg-slate-100 border text-slate-400 px-1.5 py-0.5 rounded uppercase">{item.tipo}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Inic: {item.fecha}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                            <EtapaBadge etapa={item.etapa} />
                            <p className="text-[8px] font-bold text-slate-400 mt-1.5 uppercase opacity-60 tracking-widest">Estr: {item.estrLib || 'N/A'}</p>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <div className="w-24 bg-slate-100 h-1 rounded-full overflow-hidden shadow-inner border border-slate-100">
                              <div className={`h-full transition-all duration-1000 ${getProgressColor(item.avance)}`} style={{width: `${item.avance}%`}}></div>
                            </div>
                            <span className={`text-[9px] font-black uppercase tracking-tighter ${getProgressTextColor(item.avance)}`}>
                                {item.sapStatus} ({item.avance}%)
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-2">
                                <VisualLib icon="J" status={item.libVisuals?.lib1} tooltip="Jefe de Área" />
                                <VisualLib icon="M" status={item.libVisuals?.lib2} tooltip="Gerente Manto" />
                                <VisualLib icon="P" status={item.libVisuals?.lib3} tooltip="Gerente Planta" />
                                <VisualLib icon="O" status={item.libVisuals?.lib4} tooltip="Gerente de Operaciones" />
                            </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className={`inline-flex px-2 py-1 rounded-lg border text-[10px] font-black shadow-sm ${item.dias > 15 ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-white border-slate-200 text-slate-600'}`}>
                              {item.dias} d
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                            <span className="font-black text-slate-800 text-[13px] tracking-tighter">${parseFloat(item.precio).toLocaleString()}</span>
                            <p className="text-[9px] text-slate-400 font-bold uppercase">{item.moneda}</p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in-95 duration-500 text-center px-10">
            <div className="bg-amber-50 p-8 rounded-[3rem] border-2 border-dashed border-amber-200 shadow-2xl shadow-amber-50 max-w-lg">
                <div className="bg-white p-4 rounded-3xl inline-block shadow-lg mb-6 border border-amber-100 text-amber-500">
                    <Construction size={48} className="animate-bounce" />
                </div>
                <h2 className="text-3xl font-black text-amber-800 uppercase tracking-tight mb-4">Módulo en Desarrollo</h2>
                <p className="text-amber-700 font-bold text-sm leading-relaxed mb-8">
                    Estamos trabajando para integrar la base de datos en tiempo real. Por el momento, la carga de datos se realiza de forma centralizada.
                </p>
                <div className="bg-amber-600/10 py-3 px-6 rounded-2xl text-[11px] font-black text-amber-700 uppercase tracking-[0.2em]">
                    en proceso de creación del sistema
                </div>
                <button 
                    onClick={() => setView('dashboard')}
                    className="mt-10 text-[10px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest transition-colors flex items-center gap-2 mx-auto"
                >
                    <LayoutDashboard size={14} /> Volver al Dashboard Principal
                </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

// Componentes UI Atómicos

const NavTab = ({ label, active, onClick, icon }) => (
  <button onClick={onClick} className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-[11px] font-bold transition-all ${active ? 'bg-white text-blue-700 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-800'}`}>
    {icon} {label}
  </button>
);

const MiniKpiCard = ({ label, value, icon, color, percentage }) => {
  const themes = { blue: "text-blue-600 border-blue-100", rose: "text-rose-600 border-rose-100", amber: "text-amber-600 border-amber-100" };
  return (
    <div className="bg-white rounded-2xl border p-4 shadow-sm flex flex-col justify-between relative overflow-hidden transition-transform hover:scale-[1.02] duration-300">
      <div className="flex justify-between items-start">
        <div className={`p-1.5 rounded-lg bg-slate-50 border ${themes[color]}`}>{icon}</div>
        {percentage && <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-slate-50 border ${themes[color]}`}>{percentage}</span>}
      </div>
      <div className="mt-3">
        <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">{label}</h4>
        <div className="text-xl font-black text-slate-800 tracking-tighter mt-1">{value}</div>
      </div>
    </div>
  );
};

const EtapaButton = ({ label, active, onClick, icon }) => (
    <button onClick={onClick} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${active ? 'bg-white text-blue-600 shadow-md border border-slate-200' : 'text-slate-400 hover:text-slate-600'}`}>{icon} {label}</button>
);

const FilterPill = ({ label, active, onClick }) => (
  <button onClick={onClick} className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase transition-all border-2 ${active ? 'bg-slate-800 text-white border-slate-800 shadow-sm scale-105' : 'bg-white text-slate-500 border-slate-100 hover:border-slate-300'}`}>{label}</button>
);

const FilterGroup = ({ label, opts, val, set }) => (
  <div className="flex items-center gap-2">
    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest hidden xl:block">{label}:</span>
    <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
      {opts.map(o => (
        <button key={o} onClick={() => set(o)} className={`px-3 py-1 rounded-lg text-[9px] font-black transition-all ${val === o ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
          {o}
        </button>
      ))}
    </div>
  </div>
);

const EtapaBadge = ({ etapa }) => {
    const config = { SOLPED: "bg-blue-50 text-blue-600 border-blue-100", OC: "bg-indigo-50 text-indigo-600 border-indigo-100", HAS: "bg-emerald-50 text-emerald-600 border-emerald-100" };
    return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border ${config[etapa]}`}><div className="w-1 rounded-full bg-current"></div>{etapa}</span>;
};

const VisualLib = ({ icon, status, tooltip }) => {
    const config = {
        "OK": "bg-emerald-500 text-white border-emerald-400",
        "PENDIENTE": "bg-rose-500 text-white animate-pulse border-rose-400",
        "N.A": "bg-slate-100 text-slate-300 border-slate-200"
    };
    return (
        <div 
            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black border-2 shadow-sm transition-transform hover:scale-125 cursor-help ${config[status] || config["N.A"]}`}
            title={`${tooltip}: ${status}`}
        >
            {status === "OK" ? <CheckCircle2 size={12}/> : icon}
        </div>
    );
};

export default App;