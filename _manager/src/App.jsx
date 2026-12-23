import React, { useState, useEffect } from 'react';
import * as LucideIcons from 'lucide-react';
import {request, logout, signedIn} from './access';
import Team,{Entry} from './Team';

const Icon = ({ name, size = 20, className = '' }) => {
    const LucideIcon = LucideIcons[name];
    if (!LucideIcon) return null;
    return <LucideIcon size={size} className={className} />;
};

const Button = ({ children, onClick, variant = 'primary', className = '', disabled, type="button" }) => {
    const variants = {
        primary: 'bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-white shadow-lg shadow-emerald-500/25 border border-emerald-400/30',
        secondary: 'bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white shadow-lg shadow-indigo-500/25 border border-indigo-400/30',
        whatsapp: 'bg-gradient-to-r from-[#25D366] to-[#1caa54] hover:from-[#1caa54] hover:to-[#179649] text-white shadow-lg shadow-green-500/25 border border-green-400/30',
        danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/40',
        ghost: 'bg-slate-800/40 hover:bg-slate-700/60 text-slate-300 hover:text-white border border-transparent hover:border-slate-600/50',
        outline: 'border border-slate-600 hover:border-slate-400 text-slate-400 hover:text-white bg-transparent'
    };
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`px-4 py-2.5 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 text-sm active:scale-[0.98] ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed grayscale active:scale-100' : ''}`}
        >
            {children}
        </button>
    );
};

const Input = ({ label, className = '', ...props }) => (
    <div className={`mb-4 ${className}`}>
        {label && <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 ml-1">{label}</label>}
        <input
            className="w-full bg-slate-900/50 border border-slate-700/50 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 transition-all outline-none shadow-inner"
            {...props}
        />
    </div>
);

const Select = ({ label, className = '', children, ...props }) => (
    <div className={`mb-4 ${className}`}>
        {label && <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 ml-1">{label}</label>}
        <div className="relative">
            <select
                className="w-full bg-slate-900/50 border border-slate-700/50 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 transition-all outline-none shadow-inner appearance-none"
                {...props}
            >
                {children}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-400">
                <Icon name="ChevronDown" size={16} />
            </div>
        </div>
    </div>
);

const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" onClick={onClose}></div>
            <div className="relative w-full max-w-lg bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden animate-fade-in ring-1 ring-white/10 max-h-[90vh] flex flex-col">
                <div className="px-6 py-4 border-b border-slate-800/60 flex justify-between items-center bg-slate-800/30 shrink-0">
                    <h3 className="font-bold text-white text-lg">{title}</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-700/50"><Icon name="X" /></button>
                </div>
                <div className="p-6 overflow-y-auto custom-scrollbar">
                    {children}
                </div>
            </div>
        </div>
    );
};

// ============================================================================
// SVG Dinâmico: Carretel de Filamento (Em pé na prateleira)
// ============================================================================
const FilamentSpool = ({ color, percent = 1 }) => {
    const safeColorId = (color || '#ffffff').replace(/[^a-zA-Z0-9]/g, '');

    // Cálculos para o diâmetro (grossura) dinâmico do filamento enrolado
    const maxBarrelHeight = 46; // Grosso (Cheio)
    const minBarrelHeight = 20; // Fino (Vazio)
    // O tamanho atual varia entre o mínimo e o máximo baseado na porcentagem restante
    const currentHeight = minBarrelHeight + ((maxBarrelHeight - minBarrelHeight) * Math.max(0, Math.min(1, percent)));
    // Centraliza o filamento verticalmente
    const currentY = 40 - (currentHeight / 2);

    return (
        <svg width="64" height="80" viewBox="0 0 64 80" className="drop-shadow-[0_8px_10px_rgba(0,0,0,0.6)] group-hover:-translate-y-2 transition-transform duration-300">
            <defs>
                {/* Sombreamento 3D Cilíndrico Vertical */}
                <linearGradient id={`cyl-${safeColorId}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#000" stopOpacity="0.7"/>
                    <stop offset="25%" stopColor="#000" stopOpacity="0.1"/>
                    <stop offset="50%" stopColor="#fff" stopOpacity="0.3"/>
                    <stop offset="75%" stopColor="#000" stopOpacity="0.1"/>
                    <stop offset="100%" stopColor="#000" stopOpacity="0.7"/>
                </linearGradient>
                {/* Textura de Fios */}
                <pattern id="f-threads" width="4" height="100%" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="0" x2="0" y2="80" stroke="#000" strokeWidth="1" strokeOpacity="0.3" />
                </pattern>
                {/* Gradiente das abas plásticas (Flanges) */}
                <linearGradient id="flangeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#334155"/>
                    <stop offset="50%" stopColor="#1e293b"/>
                    <stop offset="100%" stopColor="#0f172a"/>
                </linearGradient>
            </defs>

            {/* Flange Esquerda */}
            <rect x="4" y="6" width="10" height="68" rx="2" fill="url(#flangeGrad)" stroke="#020617" strokeWidth="1"/>
            {/* Eixo Central (Tubo vazio visível quando filamento está baixo) */}
            <rect x="14" y="32" width="36" height="16" fill="#0f172a" />

            {/* Filamento Enrolado (Dinâmico) */}
            <rect x="14" y={currentY} width="36" height={currentHeight} fill={color || '#fff'} />
            <rect x="14" y={currentY} width="36" height={currentHeight} fill="url(#f-threads)" />
            <rect x="14" y={currentY} width="36" height={currentHeight} fill={`url(#cyl-${safeColorId})`} />

            {/* Flange Direita */}
            <rect x="50" y="6" width="10" height="68" rx="2" fill="url(#flangeGrad)" stroke="#020617" strokeWidth="1"/>

            {/* Detalhes (Furos das Flanges) */}
            <circle cx="9" cy="40" r="3" fill="#020617" />
            <circle cx="55" cy="40" r="3" fill="#020617" />
        </svg>
    );
};

// ============================================================================
// Order Card Component
// ============================================================================
const OrderCard = ({ order, onAction, onDelete }) => {
    const statusConfig = {
        pending_budget: { color: 'border-l-yellow-400', bg: 'bg-yellow-400/10', text: 'text-yellow-400', glow: 'group-hover:shadow-yellow-500/10' },
        pending_approval: { color: 'border-l-blue-400', bg: 'bg-blue-400/10', text: 'text-blue-400', glow: 'group-hover:shadow-blue-500/10' },
        pending_payment: { color: 'border-l-purple-400', bg: 'bg-purple-400/10', text: 'text-purple-400', glow: 'group-hover:shadow-purple-500/10' },
        paid: { color: 'border-l-emerald-400', bg: 'bg-emerald-400/10', text: 'text-emerald-400', glow: 'group-hover:shadow-emerald-500/10' },
        packing: { color: 'border-l-orange-400', bg: 'bg-orange-400/10', text: 'text-orange-400', glow: 'group-hover:shadow-orange-500/10' },
        shipping: { color: 'border-l-cyan-400', bg: 'bg-cyan-400/10', text: 'text-cyan-400', glow: 'group-hover:shadow-cyan-500/10' },
        delivered: { color: 'border-l-slate-400', bg: 'bg-slate-400/10', text: 'text-slate-400', glow: 'group-hover:shadow-slate-500/10' },
    };

    const config = statusConfig[order.status];

    return (
        <div className={`bg-slate-800/40 backdrop-blur-md border border-slate-700/50 hover:bg-slate-800/70 hover:border-slate-600/60 rounded-xl p-4 mb-3 border-l-4 ${config.color} transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${config.glow} animate-fade-in group relative`}>
            <div className="flex justify-between items-start mb-3">
                <div className="flex-1 min-w-0 pr-2">
                    <h4 className="font-bold text-slate-100 truncate text-sm leading-tight group-hover:text-white transition-colors">{order.client}</h4>
                    <p className="text-[10px] text-slate-500 uppercase font-bold mt-1 tracking-wider">{order.phone || 'Sem telefone'}</p>
                </div>
                <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-md ${config.bg} ${config.text} border border-current/10`}>
                    R$ {parseFloat(order.price || 0).toFixed(2)}
                </span>
            </div>

            <p className="text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed bg-slate-950/40 p-2.5 rounded-lg border border-white/5 shadow-inner">
                {order.description}
            </p>

            {/* Mostra o custo de material e peso se existir */}
            {order.material_cost > 0 && (
                <div className="flex items-center gap-2 mb-4 text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1.5 rounded-lg w-fit border border-emerald-500/20">
                    <Icon name="Droplet" size={12} />
                    <span>Mat: <b>R$ {parseFloat(order.material_cost).toFixed(2)}</b></span>
                    <span className="text-emerald-500/50">|</span>
                    <span>{order.filament_weight}g</span>
                </div>
            )}

            <div className="flex gap-2 items-center">
                {order.status !== 'delivered' && (
                    <Button
                        onClick={() => onAction(order)}
                        className="flex-1 py-2 text-[11px] h-8 shadow-none"
                        variant={['pending_budget', 'pending_approval', 'shipping'].includes(order.status) ? 'whatsapp' : 'secondary'}
                    >
                        {order.status === 'pending_budget' && <><Icon name="DollarSign" size={14}/> Orçamento</>}
                        {order.status === 'pending_approval' && <><Icon name="Link" size={14}/> Enviar Link</>}
                        {order.status === 'pending_payment' && <><Icon name="CheckCircle" size={14}/> Confirmar</>}
                        {order.status === 'paid' && <><Icon name="Printer" size={14}/> Imprimir</>}
                        {order.status === 'packing' && <><Icon name="Package" size={14}/> Embalar</>}
                        {order.status === 'shipping' && <><Icon name="Truck" size={14}/> Enviar</>}
                    </Button>
                )}
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(order.id); }}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-red-500/20 hover:text-red-400 border border-transparent hover:border-red-500/20 transition-all"
                >
                    <Icon name="Trash2" size={16} />
                </button>
            </div>
        </div>
    );
};

// ============================================================================
// Aplicação Principal - Regras de Negócio e Telas
// ============================================================================
const EXPENSE_CATEGORIES = [
    "Filamento",
    "Manutenção",
    "Embalagens",
    "Testes / Falhas de Impressão",
    "Logística e Entrega",
    "Ferramentas e Equipamentos",
    "Software e Tecnologia",
    "Outros"
];

const FILAMENT_MATERIALS = ["PLA", "ABS", "PETG", "TPU", "Resina", "Outro"];
const localDateInputValue = () => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const getParallelInstallmentReceived = part => {
    const amount=Math.max(0,Number(part?.amount||0));
    const value=part?.receivedAmount===undefined?(part?.paid?amount:0):Number(part.receivedAmount||0);
    return Math.min(amount,Math.max(0,Number.isFinite(value)?value:0));
};
const getParallelRevenueSummary = entry => {
    const total=Number(entry.amount||0);
    const advance=Math.min(total,Math.max(0,Number(entry.advance||0)));
    const installments=Array.isArray(entry.installments)&&entry.installments.length
        ?entry.installments
        :[{id:'legacy-paid',number:1,amount:total,dueDate:String(entry.date||'').slice(0,10),paid:true,paidAt:entry.date}];
    const installmentReceived=installments.reduce((sum,part)=>sum+getParallelInstallmentReceived(part),0);
    const received=Math.min(total,(entry.advanceEmbedded?0:advance)+installmentReceived);
    return {total,advance,received,pending:Math.max(0,total-received),installments};
};
const formatParallelRevenueDate = value => {
    const normalized=String(value||'');
    const dateOnly=normalized.match(/^\d{4}-\d{2}-\d{2}$/)?.[0];
    const date=new Date(dateOnly?`${dateOnly}T12:00:00`:normalized);
    return Number.isNaN(date.getTime())?'—':date.toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'});
};

export default function App() {

    return signedIn() ? <Manager/> : <Entry/>;
}

function Manager() {
    const [state,setState] = useState(null);
    const [failure,setFailure] = useState('');
    const [offline,setOffline] = useState(false);
    const {orders=[],expenses=[],filaments=[],initial=[],colors=[],parallelRevenues=[]} = state || {};
    async function save(action,id,item) {
        setIsLoading(true);
        try {
            const next=await request({action,id,item,revision:state?.revision});
            setState(next);
            setOffline(false);
            setFailure('');
            return true;
        } catch(error) {
            setFailure(error.message);
            if(action!=='read') alert(error.message);
            return false;
        } finally {setIsLoading(false);}
    }
    useEffect(()=>{ save('read'); },[]);
    const buySpool = () => {
        setNewExpense(e=>({...e,category:'Filamento'}));
        setSidebarOpen(false);
        setView('expenses');
    };
    const [view, setView] = useState('stock');
    const [isLoading, setIsLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Data States
    const [chartMounted, setChartMounted] = useState(false);

    // Modals
    const [linkModalOpen, setLinkModalOpen] = useState(false);
    const [shippingModalOpen, setShippingModalOpen] = useState(false);
    const [printModalOpen, setPrintModalOpen] = useState(false);
    const [historyModalOpen, setHistoryModalOpen] = useState(false);

    // Temp States for Modals
    const [editingOrder, setEditingOrder] = useState(null);
    const [tempLink, setTempLink] = useState('');
    const [shippingMethod, setShippingMethod] = useState('pickup');
    const [trackingCode, setTrackingCode] = useState('');
    const [printFilamentId, setPrintFilamentId] = useState('');
    const [printWeight, setPrintWeight] = useState('');
    const [selectedSpoolForHistory, setSelectedSpoolForHistory] = useState(null);
    const revision=state?.revision;
    useEffect(()=>{
        if(revision===undefined||isLoading)return;
        let stopped=false,waiting=false;
        async function sync(){
            if(document.hidden||waiting)return;
            waiting=true;
            try{
                const next=await request({action:'sync',revision});
                if(stopped)return;
                setOffline(false);
                if(!next.unchanged && !editingOrder && !historyModalOpen){
                    setState(current=>current.revision<next.revision?next:current);
                }
            }catch{
                if(!stopped)setOffline(true);
            }finally{waiting=false;}
        }
        const timer=setInterval(sync,15000);
        document.addEventListener('visibilitychange',sync);
        return ()=>{stopped=true;clearInterval(timer);document.removeEventListener('visibilitychange',sync)};
    },[revision,isLoading,editingOrder,historyModalOpen]);

    // Forms
    const [newOrder, setNewOrder] = useState({ client: '', phone: '', description: '', price: '', paymentLink: '' });
    const [newExpense, setNewExpense] = useState({
        description: '', amount: '', category: EXPENSE_CATEGORIES[0],
        label:'', filamentMaterial: 'PLA', filamentWeightKg: '1', filamentColor: '#10b981'
    });
    const [newParallelRevenue, setNewParallelRevenue] = useState({description:'',amount:'',date:localDateInputValue(),paymentMode:'received',advanceAmount:'0',advanceAllocation:'nearest',firstDueDate:localDateInputValue(),installmentCount:'3'});
    const [parallelPaymentDrafts,setParallelPaymentDrafts] = useState({});
    const [editingParallelDueDate,setEditingParallelDueDate] = useState(null);
    useEffect(() => {
        if (view === 'analytics') setTimeout(() => setChartMounted(true), 100);
        else setChartMounted(false);
    }, [view]);

    const formatPhone = (p) => String(p || '').replace(/\D/g, '');
    const openWhatsApp = (phone, msg) => {
        const number = formatPhone(phone);
        if (!number) return alert('Telefone inválido');
        window.open(`https://wa.me/55${number}?text=${encodeURIComponent(msg)}`, '_blank');
    };

    const updateOrderStatus = (id,status) => save('status',id,{status});
    const handleOrderAction = async (order) => {
        const nextStatusMap = {
            'pending_budget': 'pending_approval',
            'pending_approval': 'pending_payment',
            'pending_payment': 'paid',
            'paid': 'packing',
            'packing': 'shipping',
            'shipping': 'delivered'
        };

        const nextStatus = nextStatusMap[order.status];

        if (order.status === 'pending_budget') {
            const msg = `Olá, ${order.client}! Tudo bem?\n\nAqui é da Nollie 3D e vim trazer os detalhes do seu projeto!\n\nOrçamento:\n- Projeto: ${order.description}\n- Valor Total: R$ ${parseFloat(order.price || 0).toFixed(2)}\n\nPodemos seguir com a produção? Qualquer dúvida, estou à disposição!`;
            openWhatsApp(order.phone, msg);
            await updateOrderStatus(order.id, nextStatus);
        }
        else if (order.status === 'pending_approval') {
            setEditingOrder(order);
            setTempLink(order.paymentLink || '');
            setLinkModalOpen(true);
        }
        else if (order.status === 'paid') {
            setEditingOrder(order);
            setPrintFilamentId(filaments.length > 0 ? filaments[0].id : '');
            setPrintWeight('');
            setPrintModalOpen(true);
        }
        else if (order.status === 'shipping') {
            setEditingOrder(order);
            setShippingMethod('pickup');
            setTrackingCode('');
            setShippingModalOpen(true);
        }
        else {
            await updateOrderStatus(order.id, nextStatus);
        }
    };

    const confirmLinkAndSend = async () => {
        if (!editingOrder) return;
        setIsLoading(true);
        try {
            if (!await save('status',editingOrder.id,{paymentLink:tempLink,status:'pending_payment'})) return;


            const msg = `Que maravilha, ${editingOrder.client}!\n\nSeu projeto está aprovado. Para confirmarmos e enviarmos para a fila de impressão, basta realizar o pagamento pelo link seguro abaixo:\n\n${tempLink}\n\nAssim que o pagamento for confirmado, te aviso por aqui. Muito obrigado!`;
            openWhatsApp(editingOrder.phone, msg);

            setLinkModalOpen(false);
            setEditingOrder(null);
        } catch (error) {
            alert("Erro ao salvar link: " + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const confirmPrintAndDeductStock = async () => {
        if (!editingOrder) return;
        if (await save('print',editingOrder.id,{filament_id:printFilamentId,filament_weight:Number(printWeight)})) {
            setPrintModalOpen(false);
            setEditingOrder(null);
        }
    };
    const confirmShippingAndSend = async () => {
        if (!editingOrder) return;
        setIsLoading(true);
        try {
            let msg = '';
            if (shippingMethod === 'pickup') {
                msg = `Olá, ${editingOrder.client}!\n\nÓtimas notícias! Seu pedido está pronto para retirada.\n\nPor favor, nos avise quando estiver a caminho para deixarmos tudo separado para você. Agradecemos a preferência!`;
            } else if (shippingMethod === 'correios') {
                msg = `Boas notícias, ${editingOrder.client}!\n\nSeu pedido acabou de ser enviado e já está a caminho!\n\n- Código de Rastreio: ${trackingCode}\n\nAgradecemos muito a preferência e esperamos que goste do resultado!`;
            } else if (shippingMethod === 'arrange') {
                msg = `Olá, ${editingOrder.client}!\n\nSeu pedido está prontinho!\n\nVamos combinar os detalhes da entrega? Me confirme qual o melhor horário e local para você.`;
            }

            if (!await save('status',editingOrder.id,{status:'delivered'})) return;

            openWhatsApp(editingOrder.phone, msg);

            setShippingModalOpen(false);
            setEditingOrder(null);
        } catch (error) {
            alert("Erro ao atualizar pedido: " + error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteOrder = id => window.confirm('Excluir pedido?') && save('deleteOrder',id);
    const handleDeleteExpense = id => window.confirm('Excluir despesa?') && save('deleteExpense',id);
    const handleDeleteFilament = id => window.confirm('Excluir o rolo e atualizar as cores do site? A despesa será mantida.') && save('deleteSpool',id);
    const handleAddOrder = async e => {
        e.preventDefault();
        if(await save('newOrder',null,{...newOrder,price:Number(newOrder.price)})) {
            setNewOrder({client:'',phone:'',description:'',price:'',paymentLink:''});
            setView('kanban');
        }
    };
    const handleAddExpense = async e => {
        e.preventDefault();
        const {description,amount,category,filamentMaterial,filamentWeightKg,filamentColor,label}=newExpense;
        const spool=category==='Filamento'?{name:description.trim(),label:label.trim(),material:filamentMaterial,
            weight_initial:Math.round(Number(filamentWeightKg)*1000),color:filamentColor}:null;
        if(await save('purchase',null,{category,amount:Number(amount),spool,
            description:spool?[filamentMaterial,description,label].join(' · '):description})) {
            setNewExpense({description:'',amount:'',category:'Filamento',filamentMaterial:'PLA',filamentWeightKg:'1',filamentColor:'#10b981',label:''});
            if(spool) setView('stock');
        }
    };
    const handleAddParallelRevenue = async e => {
        e.preventDefault();
        const description=newParallelRevenue.description.trim();
        const amount=Number(newParallelRevenue.amount);
        const advanceAmount=Number(newParallelRevenue.advanceAmount||0);
        if(!description || description.length>120 || !Number.isFinite(amount) || amount<=0 || !newParallelRevenue.date || !['received','pending','installments'].includes(newParallelRevenue.paymentMode)) {
            alert('Confira a descrição, a data e o valor do faturamento.');
            return;
        }
        if(newParallelRevenue.paymentMode!=='received'&&(!Number.isFinite(advanceAmount)||advanceAmount<0||Math.round(advanceAmount*100)>=Math.round(amount*100))) {
            alert('O adiantamento deve ser igual ou maior que zero e menor que o valor total. Para registrar tudo como recebido, selecione “Já recebido”.');
            return;
        }
        if(newParallelRevenue.paymentMode!=='received' && !newParallelRevenue.firstDueDate) {
            alert('Informe a data prevista da primeira parcela.');
            return;
        }
        if(await save('parallelRevenue',null,{...newParallelRevenue,description,amount})) {
            const today=localDateInputValue();
            setNewParallelRevenue({description:'',amount:'',date:today,paymentMode:'received',advanceAmount:'0',advanceAllocation:'nearest',firstDueDate:today,installmentCount:'3'});
        }
    };
    const handleDeleteParallelRevenue = id => window.confirm('Apagar este faturamento paralelo?') && save('deleteParallelRevenue',id);
    const handleToggleParallelInstallment = (entryId,installmentId,paid) => window.confirm(paid?'Confirmar que essa parcela foi recebida?':'Reabrir essa parcela como pendente?') && save('toggleParallelInstallment',entryId,{installmentId,paid});
    const handleCompleteParallelRevenue = id => window.confirm('Marcar todas as parcelas restantes como recebidas?') && save('receiveAllParallelInstallments',id);
    const handleRecordParallelPayment = async (event,entry) => {
        event.preventDefault();
        const paymentDraft=parallelPaymentDrafts[entry.id]||{};
        const amount=Number(paymentDraft.amount);
        const summary=getParallelRevenueSummary(entry);
        if(!Number.isFinite(amount)||amount<=0||Math.round(amount*100)>Math.round(summary.pending*100)) {
            alert('Informe um valor maior que zero e que não ultrapasse o saldo pendente.');
            return;
        }
        if(await save('recordParallelPayment',entry.id,{amount,allocationMode:paymentDraft.allocationMode||'nearest'})) {
            setParallelPaymentDrafts(current=>({...current,[entry.id]:{amount:'',allocationMode:paymentDraft.allocationMode||'nearest'}}));
        }
    };
    const handleSaveParallelDueDate = async () => {
        if(!editingParallelDueDate?.value)return alert('Selecione a nova data de vencimento.');
        if(await save('rescheduleParallelInstallment',editingParallelDueDate.entryId,{
            installmentId:editingParallelDueDate.installmentId,dueDate:editingParallelDueDate.value
        }))setEditingParallelDueDate(null);
    };
    const openSpoolHistory = (filament) => {
        setSelectedSpoolForHistory(filament);
        setHistoryModalOpen(true);
    };

    const parallelRevenueEntries = parallelRevenues.slice().sort((a,b)=>new Date(b.date)-new Date(a.date));
    const parallelTotals = parallelRevenueEntries.reduce((totals,entry)=>{
        const summary=getParallelRevenueSummary(entry);
        return {billed:totals.billed+summary.total,received:totals.received+summary.received,pending:totals.pending+summary.pending};
    },{billed:0,received:0,pending:0});
    const revenue = orders.filter(o => ['paid','packing','shipping','delivered'].includes(o.status)).reduce((a, b) => a + parseFloat(b.price || 0), 0) + parallelTotals.received;
    const pendingOrderRevenue = orders.filter(o => ['pending_budget','pending_approval','pending_payment'].includes(o.status)).reduce((a, b) => a + parseFloat(b.price || 0), 0);
    const pendingRevenue = pendingOrderRevenue + parallelTotals.pending;
    const cost = expenses.reduce((a, b) => a + parseFloat(b.amount || 0), 0);
    const profit = revenue - cost;
    const projectedNet = profit + pendingRevenue;
    const pendingInstallmentDates=parallelRevenueEntries.flatMap(entry=>getParallelRevenueSummary(entry).installments
        .filter(part=>Number(part.amount||0)-getParallelInstallmentReceived(part)>0.005)
        .map(part=>String(part.dueDate||'').slice(0,10))
        .filter(date=>/^\d{4}-\d{2}-\d{2}$/.test(date)));
    const latestPendingInstallmentDate=pendingInstallmentDates.sort().at(-1);
    const projectedNetDate=pendingRevenue<=0?'Sem saldo a receber':pendingOrderRevenue>0
        ?(latestPendingInstallmentDate?`Parcelas até ${formatParallelRevenueDate(latestPendingInstallmentDate)} · pedidos sem prazo`:'Pedidos em aberto sem data prevista')
        :(latestPendingInstallmentDate?`Até ${formatParallelRevenueDate(latestPendingInstallmentDate)}`:'Sem vencimento definido');
    const totalOrders = orders.length;

    const columns = [
        { id: 'pending_budget', title: 'Orçamento', icon: 'Clock', color: 'text-yellow-400', border: 'border-yellow-400/30' },
        { id: 'pending_approval', title: 'Aprovação', icon: 'MessageCircle', color: 'text-blue-400', border: 'border-blue-400/30' },
        { id: 'pending_payment', title: 'Pagamento', icon: 'CreditCard', color: 'text-purple-400', border: 'border-purple-400/30' },
        { id: 'paid', title: 'Imprimir', icon: 'Printer', color: 'text-emerald-400', border: 'border-emerald-400/30' },
        { id: 'packing', title: 'Acabamento', icon: 'Package', color: 'text-orange-400', border: 'border-orange-400/30' },
        { id: 'shipping', title: 'Envio', icon: 'Truck', color: 'text-cyan-400', border: 'border-cyan-400/30' },
        { id: 'delivered', title: 'Concluído', icon: 'CheckSquare', color: 'text-slate-400', border: 'border-slate-400/30' },
    ];

    const maxFinancialValue = Math.max(revenue, cost, Math.abs(profit), pendingRevenue, 1);
    const getBarHeight = (val) => chartMounted ? `${Math.max((val / maxFinancialValue) * 100, 5)}%` : '0%';


    if(!state) return <main className="min-h-screen grid place-content-center p-5 text-center gap-5">
      <h1 className="text-xl font-black">Nollie 3D · Gestão</h1>
      <p>{failure || 'Abrindo o painel…'}</p>
      {failure && <><Button onClick={()=>save('read')}>Tentar novamente</Button><button onClick={logout}>Sair da conta</button></>}
    </main>;
    // --- TELA PRINCIPAL ---
    return (
        <div className="flex h-dvh overflow-hidden bg-slate-950 font-sans text-slate-200">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-950/10 via-transparent to-transparent pointer-events-none"></div>

            {/* Sidebar */}
            {sidebarOpen&&<button aria-label="Fechar menu" onClick={()=>setSidebarOpen(false)} className="fixed inset-0 bg-black/60 z-30 lg:hidden"/>}
            <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-slate-900/80 backdrop-blur-2xl border-r border-white/5 transform transition-transform duration-300 lg:relative lg:translate-x-0 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-8 pb-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                        <Icon name="Box" size={28} className="text-white" />
                    </div>
                    <div>
                        <h1 className="font-black text-xl text-white tracking-tight leading-none">Nollie <span className="text-emerald-500">3D</span></h1>
                        <span className="text-[10px] text-slate-400 font-bold tracking-[0.2em] uppercase">Manager</span>
                    </div>
                </div>

                <div className="px-6 pb-6">
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-slate-700/50 to-transparent"></div>
                </div>

                <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
                    {[
                        { id: 'analytics', icon: 'PieChart', label: 'Dashboard' },
                        { id: 'kanban', icon: 'LayoutGrid', label: 'Pedidos' },
                        { id: 'stock', icon: 'Database', label: 'Estoque' },
                        { id: 'calculator', icon: 'Calculator', label: 'Calculadora de preço' },
                        { id: 'parallel-revenue', icon: 'CircleDollarSign', label: 'Faturamento paralelo' },
                        { id: 'expenses', icon: 'TrendingDown', label: 'Despesas' },
                        { id: 'partners', icon: 'Handshake', label: 'Parcerias' },
                        ...(state.admin?[{id:'team',icon:'Users',label:'Equipe'}]:[]),
                    ].map(item => (
                        <button
                            key={item.id}
                            onClick={() => { setView(item.id); setSidebarOpen(false); }}
                            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-medium ${view === item.id ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white border border-transparent'}`}
                        >
                            <Icon name={item.icon} size={20} /> {item.label}
                        </button>
                    ))}
                </nav>

                <div className="p-6 mt-auto">
                    <div className="grid grid-cols-2 gap-2 mb-4">
                        <div className="bg-slate-950/50 border border-white/5 p-3 rounded-2xl relative overflow-hidden min-w-0">
                            <div className="absolute -top-4 -right-4 w-16 h-16 bg-emerald-500/10 rounded-full blur-xl"></div>
                            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider block mb-1 leading-tight">Lucro atual</span>
                            <span className={`text-base font-black whitespace-nowrap ${profit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                R$ {profit.toFixed(2)}
                            </span>
                        </div>
                        <div className="bg-slate-950/50 border border-white/5 p-3 rounded-2xl relative overflow-hidden min-w-0" title="Lucro atual mais os valores a receber; as despesas já foram descontadas.">
                            <div className="absolute -top-4 -right-4 w-16 h-16 bg-cyan-500/10 rounded-full blur-xl"></div>
                            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wider block mb-1 leading-tight">Saldo previsto</span>
                            <span className={`text-base font-black whitespace-nowrap ${projectedNet>=0?'text-cyan-300':'text-red-300'}`}>
                                R$ {projectedNet.toFixed(2)}
                            </span>
                            <span className="text-[8px] leading-tight text-slate-500 block mt-1">{projectedNetDate}</span>
                        </div>
                    </div>
                    <a href="https://nollie3d.com/personalizar.html?v=chaveiros7#chaveiros-lisos" className="text-emerald-300 text-sm">Abrir geradores da Nollie</a>
                    <div className="text-xs text-slate-400 truncate mt-4">{state.account}</div><button className="block mt-2 text-red-300" onClick={logout}>Sair da conta</button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col relative overflow-hidden z-10">
                <header className="h-20 shrink-0 flex items-center justify-between px-6 lg:hidden border-b border-white/5 bg-slate-900/80 backdrop-blur-xl sticky top-0 z-30">
                    <button aria-label="Abrir menu" onClick={() => setSidebarOpen(true)} className="text-slate-300 p-2 bg-slate-800 rounded-lg"><Icon name="Menu" /></button>
                    <div className="flex items-center gap-2">
                        <Icon name="Box" className="text-emerald-500" size={24}/>
                        <span className="font-bold text-white text-lg">Nollie 3D</span>
                    </div>
                    <button aria-label="Novo pedido" onClick={() => setView('new-order')} className="text-white bg-emerald-500 p-2 rounded-lg shadow-lg shadow-emerald-500/20"><Icon name="Plus" /></button>
                </header>

                {view==='partners'&&<iframe title="Parcerias e repasses" className="flex-1 w-full border-0" src="/manager/parcerias/"/>}
                <div hidden={view==='partners'} className="flex-1 overflow-x-hidden overflow-y-auto relative p-4 lg:p-8">
                    {state.admin&&view==='team'&&<Team members={state.members} reload={()=>save("read")} busy={isLoading}/>}
                    {view === 'calculator' && <PriceCalculator filaments={filaments} />}
                    {offline&&<div role="status" className="mb-4 text-orange-200">Sem conexão com o painel. Tentando reconectar…</div>}
                    {failure && <div role="alert" className="mb-4 flex items-center flex-wrap gap-3 rounded-xl p-4 bg-orange-950 text-orange-100">
                       {failure}
                       <Button onClick={()=>save('read')}>Atualizar dados</Button>
                    </div>}

                    {/* --- ANALYTICS DASHBOARD VIEW --- */}
                    {view === 'analytics' && (
                        <div className="max-w-7xl mx-auto w-full animate-fade-in space-y-8">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tight mb-1">Visão Geral</h2>
                                    <p className="text-slate-400 font-medium">Acompanhe as métricas e a saúde da sua operação.</p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <Button variant="outline" onClick={() => setView('parallel-revenue')} className="whitespace-nowrap">
                                        <Icon name="CircleDollarSign" size={18} /> Faturamento avulso
                                    </Button>
                                    <Button onClick={() => setView('new-order')} className="shadow-emerald-500/20 whitespace-nowrap hidden sm:flex">
                                        <Icon name="Plus" size={18} /> Novo Pedido
                                    </Button>
                                </div>
                            </div>

                            {/* Metrics Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                                {[
                                    { title: 'Receita recebida', value: revenue, icon: 'TrendingUp', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', from: 'from-emerald-500/5' },
                                    { title: 'Despesas', value: cost, icon: 'TrendingDown', color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', from: 'from-red-500/5' },
                                    { title: 'Lucro Líquido', value: profit, icon: 'DollarSign', color: profit < 0 ? 'text-red-400' : 'text-blue-400', bg: profit < 0 ? 'bg-red-500/10' : 'bg-blue-500/10', border: profit < 0 ? 'border-red-500/20' : 'border-blue-500/20', from: profit < 0 ? 'from-red-500/5' : 'from-blue-500/5' },
                                    { title: 'A Receber', value: pendingRevenue, icon: 'Clock', color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', from: 'from-yellow-500/5' }
                                ].map((stat, i) => (
                                    <div key={i} className={`bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-white/5 hover:border-white/10 transition-colors relative overflow-hidden group shadow-lg`}>
                                        <div className={`absolute inset-0 bg-gradient-to-br ${stat.from} to-transparent opacity-50`}></div>
                                        <div className={`absolute right-[-20px] top-[-20px] opacity-10 group-hover:scale-110 group-hover:opacity-20 transition-all duration-500 ${stat.color}`}>
                                            <Icon name={stat.icon} size={120} />
                                        </div>
                                        <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                                            <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} border ${stat.border} flex items-center justify-center shadow-inner`}>
                                                <Icon name={stat.icon} size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-400 font-semibold mb-1">{stat.title}</p>
                                                <h3 className={`text-3xl font-black ${stat.title === 'Lucro Líquido' ? (profit < 0 ? 'text-red-400' : 'text-white') : 'text-white'}`}>
                                                    <span className="text-lg text-slate-500 mr-1">R$</span>
                                                    {Math.abs(stat.value).toFixed(2)}
                                                </h3>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Charts Section */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {/* Financial Bar Chart */}
                                <div className="bg-slate-900/60 backdrop-blur-xl border border-white/5 p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col h-[400px]">
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="font-bold text-white flex items-center gap-3 text-lg"><span className="w-2 h-6 bg-emerald-500 rounded-full"></span> Balanço Financeiro</h3>
                                    </div>
                                    <div className="flex-1 min-h-0 flex items-stretch justify-around gap-2 sm:gap-6 pb-2 border-b border-slate-800">
                                        {[
                                            { label: 'Receita', value: revenue, color: 'bg-emerald-500', hover: 'hover:bg-emerald-400', text: 'text-emerald-100' },
                                            { label: 'Despesas', value: cost, color: 'bg-red-500', hover: 'hover:bg-red-400', text: 'text-red-100' },
                                            { label: 'Lucro', value: Math.abs(profit), color: profit >= 0 ? 'bg-blue-500' : 'bg-red-700', hover: profit >= 0 ? 'hover:bg-blue-400' : 'hover:bg-red-600', text: profit >= 0 ? 'text-blue-100' : 'text-red-100', display: profit },
                                            { label: 'A Receber', value: pendingRevenue, color: 'bg-yellow-500', hover: 'hover:bg-yellow-400', text: 'text-yellow-100' }
                                        ].map((bar, i) => (
                                            <div key={i} className="flex flex-col items-center gap-4 group w-14 sm:w-24 h-full">
                                                <div className="relative flex-1 min-h-0 w-full flex items-end">
                                                    <div
                                                        className={`w-full ${bar.color} rounded-t-xl relative chart-bar flex items-end justify-center pb-3 ${bar.hover} transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.2)]`}
                                                        style={{ height: getBarHeight(bar.value) }}
                                                    >
                                                        <span className={`text-[10px] sm:text-xs font-bold ${bar.text} opacity-0 group-hover:opacity-100 transition-opacity -translate-y-8 absolute whitespace-nowrap bg-slate-800 px-2 py-1 rounded-md border border-white/10 shadow-xl`}>
                                                            R$ {(bar.display !== undefined ? bar.display : bar.value).toFixed(0)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] sm:text-xs text-slate-400 font-bold uppercase tracking-wider">{bar.label}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Status Progress Chart */}
                                <div className="bg-slate-900/60 backdrop-blur-xl border border-white/5 p-6 sm:p-8 rounded-3xl shadow-lg flex flex-col h-[400px]">
                                    <div className="flex justify-between items-center mb-8">
                                        <h3 className="font-bold text-white flex items-center gap-3 text-lg"><span className="w-2 h-6 bg-blue-500 rounded-full"></span> Funil de Pedidos</h3>
                                        <span className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700 font-bold shadow-inner">{totalOrders} Total</span>
                                    </div>

                                    <div className="flex-1 overflow-y-auto custom-scrollbar pr-4 space-y-6">
                                        {totalOrders === 0 && (
                                            <div className="h-full flex flex-col items-center justify-center text-slate-600">
                                                <Icon name="Layers" size={48} className="mb-4 opacity-50" />
                                                <p className="text-sm font-medium">Nenhum pedido no funil</p>
                                            </div>
                                        )}
                                        {columns.map(col => {
                                            const count = orders.filter(o => o.status === col.id).length;
                                            const percentage = totalOrders === 0 ? 0 : (count / totalOrders) * 100;

                                            if (totalOrders > 0 && count === 0) return null;

                                            const bgClass = col.color.replace('text-', 'bg-');

                                            return (
                                                <div key={col.id} className="group">
                                                    <div className="flex justify-between text-sm mb-2">
                                                        <span className={`font-semibold ${col.color} flex items-center gap-2`}>
                                                            <Icon name={col.icon} size={16} /> {col.title}
                                                        </span>
                                                        <span className="text-slate-400 font-bold group-hover:text-white transition-colors">{count} und <span className="text-slate-600 ml-1 font-medium">({percentage.toFixed(0)}%)</span></span>
                                                    </div>
                                                    <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-white/5 shadow-inner">
                                                        <div
                                                            className={`h-full ${bgClass} rounded-full chart-progress relative`}
                                                            style={{ width: chartMounted ? `${percentage}%` : '0%' }}
                                                        >
                                                            <div className="absolute inset-0 bg-white/20 w-full h-full animate-[pulse_2s_ease-in-out_infinite]"></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* --- KANBAN VIEW --- */}
                    {view === 'kanban' && (
                        <div className="h-full flex flex-col animate-fade-in max-w-[1600px] mx-auto">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8 shrink-0">
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tight mb-1">Quadro de Produção</h2>
                                    <p className="text-slate-400 font-medium">Controle as etapas dos pedidos em tempo real.</p>
                                </div>
                                <Button onClick={() => setView('new-order')} className="shadow-emerald-500/20">
                                    <Icon name="Plus" size={18} /> Novo Pedido
                                </Button>
                            </div>

                            <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4 custom-scrollbar">
                                <div className="flex gap-6 h-full min-w-max">
                                    {columns.map(col => {
                                        const colOrders = orders.filter(o => o.status === col.id);
                                        return (
                                            <div key={col.id} className={`w-[min(340px,82vw)] flex flex-col h-full bg-slate-900/40 backdrop-blur-xl rounded-3xl border border-white/5 shadow-xl`}>
                                                {/* Column Header */}
                                                <div className={`p-5 flex items-center justify-between border-b ${col.border} bg-slate-800/20 rounded-t-3xl`}>
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-8 h-8 rounded-lg ${col.color.replace('text-', 'bg-').replace('400', '500/20')} ${col.color} flex items-center justify-center border ${col.border}`}>
                                                            <Icon name={col.icon} size={16} />
                                                        </div>
                                                        <h3 className="font-bold text-slate-200 text-sm uppercase tracking-wide">{col.title}</h3>
                                                    </div>
                                                    <span className="bg-slate-950 text-slate-400 text-xs font-bold px-2.5 py-1 rounded-lg border border-slate-800 shadow-inner">
                                                        {colOrders.length}
                                                    </span>
                                                </div>

                                                {/* Column Content */}
                                                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                                                    {colOrders.length === 0 && (
                                                        <div className="h-full flex flex-col items-center justify-center text-center opacity-40">
                                                            <div className={`w-16 h-16 border-2 border-dashed ${col.border} rounded-full flex items-center justify-center mb-4 ${col.color}`}>
                                                                <Icon name="Ghost" size={28} />
                                                            </div>
                                                            <span className="text-sm font-semibold text-slate-500">Nenhum item</span>
                                                        </div>
                                                    )}
                                                    {colOrders.map(order => (
                                                        <OrderCard
                                                            key={order.id}
                                                            order={order}
                                                            onAction={handleOrderAction}
                                                            onDelete={handleDeleteOrder}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* --- STOCK / FILAMENTS VIEW (THE SHELF) --- */}
                    {view === 'stock' && (
                        <div className="max-w-7xl mx-auto w-full animate-fade-in pb-12">
                            <div className="flex flex-wrap gap-4 justify-between items-end mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tight mb-1">Prateleira de Filamentos</h2>
                                    <p className="text-slate-400 font-medium">Controle visual do seu estoque organizado por material.</p>
                                </div>
                                <Button onClick={buySpool}><Icon name="Plus" size={16}/> Novo rolo</Button>
                            </div>

                            <section className="rounded-2xl border border-slate-700 bg-slate-900 p-5 mb-8">
                                <h3 className="font-bold text-lg">Cores nos geradores</h3>
                                <p className="text-sm text-slate-400 mb-4">Os geradores consultam o estoque a cada 30 segundos. Só o nome da cor e a amostra ficam públicos.</p>
                                <div className="flex flex-wrap gap-3">
                                {colors.map(({nome,cor})=><div key={cor} className="inline-flex items-center gap-2 rounded-full bg-slate-800 px-3 py-2 text-sm">
                                    <span className="w-5 h-5 rounded-full ring-1 ring-white/30" style={{backgroundColor:cor}}/>{nome} <small>{cor}</small>
                                    {initial.some(c=>c.cor===cor) && <button title="Remover cor sem rolo" aria-label={'Remover '+nome} onClick={()=>confirm('Retirar '+nome+' dos geradores?')&&save('removeInitial',cor)}><Icon name="X" size={16}/></button>}
                                </div>)}
                                {!colors.length && <span>Nenhuma cor disponível.</span>}
                                </div>
                                {!!initial.length && <p className="text-xs text-slate-400 mt-4">As cores com × ainda não têm peso cadastrado. Use o mesmo código de cor no novo rolo para passar a controlar o saldo.</p>}
                            </section>
                            <div className="space-y-16">
                                {FILAMENT_MATERIALS.map(material => {
                                    const mats = filaments.filter(f => f.material === material);
                                    if (mats.length === 0) return null; // Não mostra prateleira vazia

                                    return (
                                        <div key={material} className="relative pt-6">
                                            {/* Etiqueta da Prateleira */}
                                            <div className="absolute top-0 left-6 bg-slate-800 border border-slate-700 px-6 py-1.5 rounded-t-xl z-10 text-slate-300 font-black tracking-widest uppercase text-sm shadow-md">
                                                {material}
                                            </div>

                                            {/* Caixa da Prateleira (Shelf) */}
                                            <div className="relative bg-slate-900/40 backdrop-blur-md border border-slate-700/50 rounded-3xl rounded-tl-none px-6 pt-10 pb-7 overflow-hidden shadow-2xl">

                                                {/* Prateleira de madeira, abaixo dos rótulos dos rolos */}
                                                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-8 z-0">
                                                    <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-[#f1cf9c] via-[#d7a96e] to-[#bc8550] shadow-[0_2px_7px_rgba(0,0,0,0.3)]"></div>
                                                    <div className="absolute inset-x-0 top-2 h-4 bg-gradient-to-b from-[#b57b48] via-[#8d5933] to-[#704326] border-y border-[#efc48b]/35 shadow-[inset_0_2px_4px_rgba(255,235,195,0.16),inset_0_-3px_5px_rgba(27,14,8,0.4)]"></div>
                                                    <div className="absolute inset-x-0 bottom-0 h-3 bg-gradient-to-b from-[#704326] to-[#38251c] border-t border-[#e2b77b]/35 shadow-[0_5px_12px_rgba(0,0,0,0.42)]"></div>
                                                    <div className="absolute left-0 right-0 top-[11px] h-px opacity-35 bg-gradient-to-r from-transparent via-[#f6d6a4] to-transparent"></div>
                                                </div>

                                                {/* Fileira de Filamentos */}
                                                <div className="relative z-10 flex items-end gap-2 overflow-x-auto pb-1 custom-scrollbar">
                                                    {mats.map(filament => {
                                                        const percent = filament.weight_current / filament.weight_initial;
                                                        return (
                                                            <div key={filament.id} className="relative group cursor-pointer flex flex-col items-center w-28 shrink-0" onClick={() => openSpoolHistory(filament)}>
                                                                <FilamentSpool color={filament.color} percent={percent} />
                                                                <span className="text-sm truncate w-full text-center">{filament.label}</span><span className="text-xs text-slate-400">{filament.weight_current} g</span>

                                                                {/* Botão flutuante de Excluir */}
                                                                <button
                                                                    onClick={(e) => { e.stopPropagation(); handleDeleteFilament(filament.id); }}
                                                                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity z-20 shadow-lg hover:bg-red-400 hover:scale-110"
                                                                >
                                                                    <Icon name="X" size={12} />
                                                                </button>

                                                                {/* Tooltip Hover */}
                                                                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-xs px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none border border-slate-700 shadow-xl flex flex-col items-center">
                                                                    <span className="font-bold text-slate-200">{filament.label} · {filament.name}</span>
                                                                    <span className={`${percent < 0.2 ? 'text-red-400' : 'text-emerald-400'} font-black`}>{filament.weight_current.toFixed(0)}g</span>
                                                                    {/* Setinha do tooltip */}
                                                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-950 border-b border-r border-slate-700 rotate-45"></div>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}

                                {filaments.length === 0 && (
                                    <div className="bg-slate-900/60 backdrop-blur-xl border border-white/5 rounded-3xl flex flex-col items-center justify-center text-slate-500 opacity-80 py-32 shadow-xl">
                                        <Icon name="Database" size={64} className="mb-6 text-slate-700" />
                                        <p className="text-xl font-bold text-slate-300">Sua prateleira está vazia.</p>
                                        <p className="text-sm mt-2">Vá até "Despesas" e registre a compra de um novo rolo.</p>
                                        <Button onClick={() => setView('expenses')} className="mt-6">Ir para Despesas</Button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* --- NEW ORDER VIEW --- */}
                    {view === 'new-order' && (
                        <div className="flex justify-center items-start animate-fade-in">
                            <div className="w-full max-w-3xl">
                                <button onClick={() => setView('kanban')} className="flex items-center gap-2 text-slate-400 hover:text-emerald-400 font-semibold mb-8 transition-colors group">
                                    <div className="w-8 h-8 bg-slate-800 group-hover:bg-emerald-500/20 rounded-full flex items-center justify-center border border-transparent group-hover:border-emerald-500/30 transition-all">
                                        <Icon name="ArrowLeft" size={16} />
                                    </div>
                                    Voltar aos Pedidos
                                </button>

                                <div className="bg-slate-900/60 backdrop-blur-xl p-8 sm:p-10 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[80px]"></div>

                                    <div className="flex items-center gap-4 mb-10 border-b border-slate-800 pb-6 relative z-10">
                                        <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center border border-emerald-500/30">
                                            <Icon name="PlusCircle" size={24} />
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-black text-white">Registrar Novo Pedido</h2>
                                            <p className="text-slate-400 text-sm font-medium mt-1">Preencha os dados do cliente e do projeto.</p>
                                        </div>
                                    </div>

                                    <form onSubmit={handleAddOrder} className="relative z-10 space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Input label="Nome do Cliente" value={newOrder.client} onChange={e => setNewOrder({...newOrder, client: e.target.value})} placeholder="Ex: João da Silva" required />
                                            <Input label="WhatsApp (com DDD)" value={newOrder.phone} onChange={e => setNewOrder({...newOrder, phone: e.target.value})} placeholder="(11) 99999-9999" />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <Input label="Valor do Projeto (R$)" type="number" step="0.01" value={newOrder.price} onChange={e => setNewOrder({...newOrder, price: e.target.value})} placeholder="0.00" />
                                            <Input label="Link Pagamento (Opcional)" value={newOrder.paymentLink} onChange={e => setNewOrder({...newOrder, paymentLink: e.target.value})} placeholder="https://mercadopago.com/..." />
                                        </div>

                                        <div className="pt-2">
                                            <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 ml-1">Descrição Detalhada do Projeto</label>
                                            <textarea
                                                value={newOrder.description}
                                                onChange={e => setNewOrder({...newOrder, description: e.target.value})}
                                                placeholder="Cor, material, quantidade, medidas..."
                                                required
                                                rows="4"
                                                className="w-full bg-slate-950/50 border border-slate-700/50 focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20 rounded-xl px-4 py-3 text-white placeholder-slate-600 transition-all outline-none resize-none shadow-inner custom-scrollbar"
                                            ></textarea>
                                        </div>

                                        <div className="mt-10 flex gap-4 pt-6 border-t border-slate-800">
                                            <Button variant="ghost" className="flex-1 py-4" onClick={() => setView('kanban')}>Cancelar</Button>
                                            <Button type="submit" className="flex-[2] py-4 text-base shadow-emerald-500/20" disabled={isLoading}>
                                                {isLoading ? <Icon name="Loader2" className="animate-spin" /> : <><Icon name="Check" size={20}/> Salvar e Criar Pedido</>}
                                            </Button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* --- PARALLEL REVENUE VIEW --- */}
                    {view === 'parallel-revenue' && (
                        <div className="max-w-6xl mx-auto w-full animate-fade-in">
                            <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                                <div>
                                    <h2 className="text-3xl font-black text-white tracking-tight mb-1">Faturamento paralelo</h2>
                                    <p className="text-slate-400 font-medium">Registre valores recebidos fora dos pedidos acompanhados neste painel.</p>
                                </div>
                                <div className="bg-emerald-500/10 px-5 py-3 rounded-2xl border border-emerald-500/20">
                                    <span className="text-xs text-emerald-300/70 uppercase font-bold tracking-wider block">Total faturado</span>
                                    <span className="text-2xl font-black text-emerald-400">R$ {parallelTotals.billed.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                                <div className="bg-emerald-500/10 px-4 py-3 rounded-2xl border border-emerald-500/20">
                                    <span className="text-xs text-emerald-300/70 uppercase font-bold tracking-wider block">Já recebido</span>
                                    <span className="text-xl font-black text-emerald-400">R$ {parallelTotals.received.toFixed(2)}</span>
                                </div>
                                <div className="bg-amber-500/10 px-4 py-3 rounded-2xl border border-amber-500/20">
                                    <span className="text-xs text-amber-300/70 uppercase font-bold tracking-wider block">Saldo pendente</span>
                                    <span className="text-xl font-black text-amber-300">R$ {parallelTotals.pending.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-1">
                                    <div className="bg-slate-900/60 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-[60px]"></div>
                                        <h3 className="font-bold text-white mb-2 flex items-center gap-3 text-lg relative z-10">
                                            <span className="w-10 h-10 bg-emerald-500/15 rounded-xl flex items-center justify-center border border-emerald-500/20">
                                                <Icon name="CircleDollarSign" className="text-emerald-400" size={20} />
                                            </span>
                                            Novo faturamento
                                        </h3>
                                        <p className="text-sm text-slate-400 mb-6 relative z-10">Registre uma venda ou serviço e acompanhe o valor recebido ou que ainda falta receber.</p>

                                        <form onSubmit={handleAddParallelRevenue} className="space-y-4 relative z-10">
                                            <Input label="Origem ou descrição" value={newParallelRevenue.description} onChange={e=>setNewParallelRevenue({...newParallelRevenue,description:e.target.value})} placeholder="Ex.: venda na orla" maxLength={120} required />
                                            <Input label="Valor total faturado (R$)" type="number" min="0.01" step="0.01" value={newParallelRevenue.amount} onChange={e=>setNewParallelRevenue({...newParallelRevenue,amount:e.target.value})} placeholder="0,00" required />
                                            <Input label="Data do faturamento" type="date" value={newParallelRevenue.date} onChange={e=>setNewParallelRevenue({...newParallelRevenue,date:e.target.value})} required />
                                            <Select label="Recebimento" value={newParallelRevenue.paymentMode} onChange={e=>setNewParallelRevenue({...newParallelRevenue,paymentMode:e.target.value})}>
                                                <option value="received">Já recebido</option>
                                                <option value="pending">Pendente — pagamento único</option>
                                                <option value="installments">Parcelado</option>
                                            </Select>
                                            {newParallelRevenue.paymentMode!=='received'&&(
                                                <div>
                                                    <Input label="Adiantamento já recebido (R$)" type="number" min="0" step="0.01" value={newParallelRevenue.advanceAmount} onChange={e=>setNewParallelRevenue({...newParallelRevenue,advanceAmount:e.target.value})} placeholder="0,00" />
                                                    <p className="text-xs text-slate-500 mt-1">Esse valor entra como recebido e é descontado do saldo a pagar.</p>
                                                </div>
                                            )}
                                            {newParallelRevenue.paymentMode==='installments'&&Number(newParallelRevenue.advanceAmount)>0&&(
                                                <Select label="Como abater o adiantamento" value={newParallelRevenue.advanceAllocation} onChange={e=>setNewParallelRevenue({...newParallelRevenue,advanceAllocation:e.target.value})}>
                                                    <option value="nearest">Abater primeiro a parcela mais próxima</option>
                                                    <option value="even">Distribuir igualmente entre as parcelas</option>
                                                </Select>
                                            )}
                                            {newParallelRevenue.paymentMode!=='received'&&(
                                                <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800 animate-fade-in">
                                                    <Input label={newParallelRevenue.paymentMode==='installments'?'Vencimento da 1ª parcela':'Data prevista de recebimento'} type="date" value={newParallelRevenue.firstDueDate} onChange={e=>setNewParallelRevenue({...newParallelRevenue,firstDueDate:e.target.value})} required />
                                                    {newParallelRevenue.paymentMode==='installments'&&(
                                                        <Select label="Quantidade de parcelas" value={newParallelRevenue.installmentCount} onChange={e=>setNewParallelRevenue({...newParallelRevenue,installmentCount:e.target.value})}>
                                                            {Array.from({length:23},(_,i)=>i+2).map(count=><option key={count} value={count}>{count} parcelas mensais</option>)}
                                                        </Select>
                                                    )}
                                                </div>
                                            )}
                                            <div className="bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-400 leading-relaxed">
                                                Adiantamentos recebidos e parcelas confirmadas entram na receita e no lucro; o saldo restante aparece em <span className="text-amber-300 font-semibold">A Receber</span>. Custos vão em <span className="text-red-300 font-semibold">Despesas</span>.
                                            </div>
                                            <Button type="submit" className="w-full py-4" disabled={isLoading}>
                                                <Icon name="Plus" size={18} /> Registrar faturamento
                                            </Button>
                                        </form>
                                    </div>
                                </div>

                                <div className="lg:col-span-2">
                                    <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl overflow-hidden min-h-[420px]">
                                        <div className="p-6 border-b border-slate-800 bg-slate-800/30 flex items-center justify-between gap-4">
                                            <div>
                                                <h3 className="font-bold text-white text-lg">Faturamentos e parcelas</h3>
                                                <p className="text-xs text-slate-400 mt-1">{parallelRevenueEntries.length} lançamento{parallelRevenueEntries.length===1?'':'s'} sem pedido vinculado</p>
                                            </div>
                                            <Icon name="ReceiptText" className="text-emerald-400" size={22} />
                                        </div>
                                        <div className="p-4 sm:p-6 space-y-3">
                                            {parallelRevenueEntries.length===0&&(
                                                <div className="min-h-[300px] flex flex-col items-center justify-center text-slate-500 text-center px-6">
                                                    <Icon name="WalletCards" size={48} className="mb-4 text-slate-600" />
                                                    <p className="text-base font-semibold text-slate-300">Ainda não há faturamentos paralelos.</p>
                                                    <p className="text-sm mt-1">Os lançamentos aparecem aqui e entram no lucro do dashboard.</p>
                                                </div>
                                            )}
                                            {parallelRevenueEntries.map(entry=>{
                                                const summary=getParallelRevenueSummary(entry);
                                                const hasStoredInstallments=Array.isArray(entry.installments)&&entry.installments.length>0;
                                                const supportsPartialPayments=Boolean(entry.advanceEmbedded||entry.paymentAllocationVersion);
                                                const completed=summary.pending<0.005;
                                                const status=completed?'Concluído':summary.received>0?'Parcial':'Pendente';
                                                const statusStyle=completed?'text-emerald-300 bg-emerald-500/10 border-emerald-500/20':summary.received>0?'text-amber-200 bg-amber-500/10 border-amber-500/20':'text-slate-300 bg-slate-700/40 border-slate-600/50';
                                                return (
                                                    <div key={entry.id} className="bg-slate-800/40 border border-slate-700/50 p-4 sm:p-5 rounded-2xl hover:bg-slate-700/40 transition-all group">
                                                        <div className="flex items-start justify-between gap-4">
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0"><Icon name="Receipt" size={18} /></div>
                                                                <div className="min-w-0">
                                                                    <p className="font-bold text-slate-100 truncate">{entry.description}</p>
                                                                    <p className="text-xs text-slate-500 mt-1">Faturado em {formatParallelRevenueDate(entry.date)} • Fora dos pedidos</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusStyle}`}>{status}</span>
                                                                <button onClick={()=>handleDeleteParallelRevenue(entry.id)} aria-label={`Apagar ${entry.description}`} className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-slate-500 hover:bg-red-500/20 hover:text-red-400 border border-slate-700 hover:border-red-500/30 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100"><Icon name="Trash2" size={16} /></button>
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-2 my-4 text-xs">
                                                            <div className="bg-slate-950/40 rounded-xl px-3 py-2"><span className="text-slate-500 block">Faturado</span><span className="text-slate-200 font-bold">R$ {summary.total.toFixed(2)}</span></div>
                                                            <div className="bg-emerald-950/30 rounded-xl px-3 py-2"><span className="text-emerald-300/70 block">Recebido</span><span className="text-emerald-300 font-bold">R$ {summary.received.toFixed(2)}</span></div>
                                                            <div className="bg-amber-950/30 rounded-xl px-3 py-2"><span className="text-amber-300/70 block">Pendente</span><span className="text-amber-200 font-bold">R$ {summary.pending.toFixed(2)}</span></div>
                                                        </div>
                                                        <div className="space-y-2">
                                                            {summary.advance>0&&(
                                                                <div className="flex flex-wrap items-center justify-between gap-3 bg-emerald-950/30 border border-emerald-500/20 rounded-xl px-3 py-2.5">
                                                                    <div>
                                                                        <p className="text-sm text-slate-200 font-semibold">Adiantamento <span className="text-slate-500 font-normal">• recebido em {formatParallelRevenueDate(entry.advancePaidAt||entry.date)}</span></p>
                                                                        <p className="text-xs mt-0.5 text-emerald-300">Recebido · R$ {summary.advance.toFixed(2)}</p>
                                                                    </div>
                                                                    <span className="text-xs font-semibold text-emerald-300 px-2">Abatido do saldo</span>
                                                                </div>
                                                            )}
                                                            {summary.installments.map((part,index)=>{
                                                                const partLabel=summary.installments.length===1?'Pagamento único':`Parcela ${part.number||index+1} de ${summary.installments.length}`;
                                                                const partReceived=getParallelInstallmentReceived(part);
                                                                const partRemaining=Math.max(0,Number(part.amount||0)-partReceived);
                                                                const partPaid=partRemaining<0.005;
                                                                const dateLabel=partPaid?`confirmada em ${formatParallelRevenueDate(part.paidAt||entry.date)}`:`vence ${formatParallelRevenueDate(part.dueDate||entry.date)}`;
                                                                const isEditingDueDate=editingParallelDueDate?.entryId===entry.id&&editingParallelDueDate?.installmentId===part.id;
                                                                return (
                                                                    <div key={part.id||index} className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/40 border border-slate-800 rounded-xl px-3 py-2.5">
                                                                        <div className="min-w-0 flex-1">
                                                                            <p className="text-sm text-slate-200 font-semibold">{partLabel} <span className="text-slate-500 font-normal">• {dateLabel}</span></p>
                                                                            <p className={`text-xs mt-0.5 ${partPaid?'text-emerald-300':partReceived>0?'text-cyan-300':'text-amber-300'}`}>
                                                                                {partPaid?`Recebida · R$ ${Number(part.amount||0).toFixed(2)}`:partReceived>0?`Parcial: R$ ${partReceived.toFixed(2)} recebido · R$ ${partRemaining.toFixed(2)} restante`:`Aguardando recebimento · R$ ${partRemaining.toFixed(2)}`}
                                                                            </p>
                                                                            {!partPaid&&hasStoredInstallments&&(
                                                                                isEditingDueDate?(
                                                                                    <div className="flex flex-wrap items-center gap-2 mt-2">
                                                                                        <input aria-label={`Novo vencimento da ${partLabel}`} type="date" value={editingParallelDueDate.value} onChange={event=>setEditingParallelDueDate({...editingParallelDueDate,value:event.target.value})} className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100" />
                                                                                        <button type="button" disabled={isLoading} onClick={handleSaveParallelDueDate} className="text-xs font-bold text-emerald-300 hover:text-emerald-200 disabled:opacity-50">Salvar data</button>
                                                                                        <button type="button" onClick={()=>setEditingParallelDueDate(null)} className="text-xs text-slate-400 hover:text-white">Cancelar</button>
                                                                                    </div>
                                                                                ):(
                                                                                    <button type="button" onClick={()=>setEditingParallelDueDate({entryId:entry.id,installmentId:part.id,value:String(part.dueDate||'').slice(0,10)})} className="mt-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200">Alterar vencimento</button>
                                                                                )
                                                                            )}
                                                                        </div>
                                                                        {hasStoredInstallments&&!supportsPartialPayments?(
                                                                            <button type="button" onClick={()=>handleToggleParallelInstallment(entry.id,part.id, !partPaid)} className={`text-xs font-bold px-3 py-2 rounded-lg border transition-colors ${partPaid?'text-slate-400 border-slate-700 hover:text-red-300 hover:border-red-500/30':'text-emerald-300 border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20'}`}>
                                                                                {partPaid?<><Icon name="Undo2" size={14} className="inline mr-1"/>Desfazer</>:<><Icon name="Check" size={14} className="inline mr-1"/>Confirmar recebimento</>}
                                                                            </button>
                                                                        ):partPaid?<span className="text-xs font-semibold text-emerald-300 px-2">Quitada</span>:null}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                        {!completed&&summary.installments.length>1&&(
                                                            <Button variant="outline" className="mt-3 w-full" onClick={()=>handleCompleteParallelRevenue(entry.id)}>
                                                                <Icon name="CheckCheck" size={16} /> Concluir recebimento de todas as parcelas
                                                            </Button>
                                                        )}
                                                        {!completed&&(
                                                            <form onSubmit={event=>handleRecordParallelPayment(event,entry)} className="mt-4 rounded-xl border border-slate-700 bg-slate-950/50 p-3 space-y-3">
                                                                <div>
                                                                    <p className="text-sm font-bold text-slate-200">Registrar parcela, adiantamento ou pagamento parcial</p>
                                                                    <p className="text-xs text-slate-500 mt-1">{parallelPaymentDrafts[entry.id]?.allocationMode==='even'?'O valor será distribuído igualmente entre as parcelas que ainda têm saldo.':'O valor quita primeiro o vencimento mais próximo; o excedente antecipa as seguintes.'}</p>
                                                                </div>
                                                                <Input label="Valor recebido agora (R$)" type="number" min="0.01" max={summary.pending.toFixed(2)} step="0.01" value={parallelPaymentDrafts[entry.id]?.amount??''} onChange={event=>setParallelPaymentDrafts(current=>({...current,[entry.id]:{...(current[entry.id]||{}),amount:event.target.value}}))} placeholder="0,00" required />
                                                                {summary.installments.filter(part=>Number(part.amount||0)-getParallelInstallmentReceived(part)>0.005).length>1&&(
                                                                    <Select label="Como abater o pagamento" value={parallelPaymentDrafts[entry.id]?.allocationMode||'nearest'} onChange={event=>setParallelPaymentDrafts(current=>({...current,[entry.id]:{...(current[entry.id]||{}),allocationMode:event.target.value}}))}>
                                                                        <option value="nearest">Parcela com vencimento mais próximo</option>
                                                                        <option value="even">Distribuir igualmente entre parcelas abertas</option>
                                                                    </Select>
                                                                )}
                                                                <Button type="submit" className="w-full" disabled={isLoading}>
                                                                    <Icon name="CircleDollarSign" size={16} /> Registrar recebimento
                                                                </Button>
                                                            </form>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* --- EXPENSES VIEW --- */}
                    {view === 'expenses' && (
                        <div className="max-w-6xl mx-auto w-full animate-fade-in">
                            <div className="mb-8">
                                <h2 className="text-3xl font-black text-white tracking-tight mb-1">Gestão de Despesas</h2>
                                <p className="text-slate-400 font-medium">Controle seus custos com estoque, logística e manutenção.</p>
                            </div>

                            <div className="flex flex-col lg:flex-row gap-8">
                                {/* Form Section */}
                                <div className="lg:w-1/3">
                                    <div className="bg-slate-900/60 backdrop-blur-xl p-8 rounded-3xl border border-white/5 sticky top-8 shadow-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-[60px]"></div>

                                        <h3 className="font-bold text-white mb-8 flex items-center gap-3 text-lg">
                                            <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center border border-red-500/30">
                                                <Icon name="MinusCircle" className="text-red-400" size={20} />
                                            </div>
                                            Nova Saída
                                        </h3>

                                        <form onSubmit={handleAddExpense} className="space-y-5 relative z-10">
                                            <Select label="Categoria" value={newExpense.category} onChange={e => setNewExpense({...newExpense, category: e.target.value})}>
                                                {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                            </Select>

                                            {/* Campos dinâmicos se for Filamento */}
                                            {newExpense.category === 'Filamento' ? (
                                                <div className="space-y-5 animate-fade-in bg-slate-950/40 p-4 rounded-2xl border border-slate-800">
                                                    <div className="flex items-center gap-2 mb-2 text-emerald-400 text-xs font-bold uppercase tracking-widest">
                                                        <Icon name="Disc" size={14} /> Novo Estoque
                                                    </div>

                                                    <Select label="Material" value={newExpense.filamentMaterial} onChange={e => setNewExpense({...newExpense, filamentMaterial: e.target.value})}>
                                                        {FILAMENT_MATERIALS.map(mat => <option key={mat} value={mat}>{mat}</option>)}
                                                    </Select>

                                                    <Input label="Nome da cor no site" placeholder="Ex. Azul oceano" required maxLength={45} value={newExpense.label} onChange={e=>setNewExpense({...newExpense,label:e.target.value})}/>
                                                    <Input label="Marca / Modelo" value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} placeholder="Ex: Esun Premium" required />
                                                    <div className="flex gap-2 flex-wrap">{colors.map(c=><button key={c.cor} type="button" title={c.nome} aria-label={c.nome} className="w-7 h-7 rounded-full border border-white/40" style={{background:c.cor}} onClick={()=>setNewExpense({...newExpense,label:c.nome,filamentColor:c.cor})}/>)}</div>

                                                    <div className="flex gap-4">
                                                        <Input className="flex-1 min-w-0 mb-0" label="Peso (KG)" type="number" step="0.01" value={newExpense.filamentWeightKg} onChange={e => setNewExpense({...newExpense, filamentWeightKg: e.target.value})} min="0.01" placeholder="1.0" required />
                                                        <div className="w-16 shrink-0">
                                                            <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 ml-1">Cor</label>
                                                            <input
                                                                type="color"
                                                                value={newExpense.filamentColor}
                                                                onChange={e => setNewExpense({...newExpense, filamentColor: e.target.value})}
                                                                className="w-full h-[46px] rounded-xl bg-slate-900 border border-slate-700 cursor-pointer p-1"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <Input label="Descrição do Gasto" value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} placeholder="Ex: Plástico Bolha" required />
                                            )}

                                            <Input label="Valor Total (R$)" type="number" step="0.01" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})} placeholder="0.00" required />

                                            <Button type="submit" variant="danger" className="w-full py-4 mt-4 font-bold tracking-wide" disabled={isLoading}>
                                                <Icon name="TrendingDown" size={18}/> Lançar Despesa
                                            </Button>
                                        </form>
                                    </div>
                                </div>

                                {/* List Section */}
                                <div className="lg:w-2/3">
                                    <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-white/5 shadow-2xl overflow-hidden flex flex-col h-full min-h-[500px]">
                                        <div className="p-6 sm:p-8 border-b border-slate-800 bg-slate-800/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                            <div>
                                                <h3 className="font-bold text-white text-lg">Histórico de Saídas</h3>
                                                <p className="text-xs text-slate-400 mt-1">Todas as despesas registradas</p>
                                            </div>
                                            <div className="flex items-center gap-3 bg-red-500/10 px-4 py-2 rounded-xl border border-red-500/20 shadow-inner">
                                                <Icon name="CreditCard" className="text-red-400" size={18}/>
                                                <span className="text-red-400 font-black text-lg">R$ {cost.toFixed(2)}</span>
                                            </div>
                                        </div>

                                        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar space-y-3">
                                            {expenses.length === 0 && (
                                                <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-60 py-10">
                                                    <Icon name="CheckCircle2" size={48} className="mb-4 text-slate-600" />
                                                    <p className="text-base font-medium">Nenhuma despesa registrada ainda.</p>
                                                    <p className="text-sm">Seu caixa está intacto!</p>
                                                </div>
                                            )}
                                            {expenses.map(expense => (
                                                <div key={expense.id} className="bg-slate-800/40 border border-slate-700/50 p-5 rounded-2xl flex items-center justify-between hover:bg-slate-700/40 hover:border-slate-600/50 transition-all group">
                                                    <div className="flex items-center gap-4">
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border shrink-0 ${expense.category === 'Filamento' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>
                                                            <Icon name={expense.category === 'Filamento' ? 'Disc' : 'Receipt'} size={16} />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-slate-200 text-sm sm:text-base">{expense.description}</p>
                                                            <p className="text-xs text-slate-500 font-medium mt-0.5">{new Date(expense.date).toLocaleDateString('pt-BR', {day:'2-digit', month:'short', year:'numeric'})} • {expense.category}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                                                        <span className="font-black text-red-400 tracking-wide">- R$ {parseFloat(expense.amount).toFixed(2)}</span>
                                                        <button onClick={() => handleDeleteExpense(expense.id)} className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-slate-500 hover:bg-red-500/20 hover:text-red-400 border border-slate-700 hover:border-red-500/30 transition-all opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                                                            <Icon name="Trash2" size={16} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal de Impressão e Abatimento de Estoque */}
            <Modal isOpen={printModalOpen} onClose={() => setPrintModalOpen(false)} title="Registrar Uso de Material">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                        <Icon name="Printer" size={28} />
                    </div>
                    <h4 className="font-bold text-white text-lg mb-2">Enviar para Impressão</h4>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Selecione qual filamento será usado neste pedido para abatermos do seu estoque e calcularmos o custo.
                    </p>
                </div>

                {filaments.length > 0 ? (
                    <div className="space-y-4">
                        <Select label="Filamento Utilizado" value={printFilamentId} onChange={e => setPrintFilamentId(e.target.value)}>
                            {filaments.map(f => (
                                <option key={f.id} value={f.id}>[{f.material}] {f.label} · {f.name} ({f.weight_current.toFixed(0)}g restam)</option>
                            ))}
                        </Select>
                        <Input
                            label="Quantidade Gasta (Gramas)"
                            type="number"
                            value={printWeight}
                            onChange={(e) => setPrintWeight(e.target.value)}
                            placeholder="Ex: 150"
                        />
                    </div>
                ) : (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 text-center">
                        <p className="text-yellow-400 text-sm font-medium">Você ainda não tem filamentos cadastrados no estoque.</p>
                    </div>
                )}

                <div className="flex gap-3 mt-8">
                    <Button variant="ghost" className="flex-1 py-3" onClick={() => setPrintModalOpen(false)}>Cancelar</Button>
                    <Button variant="primary" className="flex-[2] py-3 text-sm" onClick={confirmPrintAndDeductStock}>
                        <Icon name="CheckCircle" size={18} /> Iniciar Impressão
                    </Button>
                </div>
            </Modal>

            {/* Modal de Histórico de Peças (Estoque) */}
            <Modal isOpen={historyModalOpen} onClose={() => setHistoryModalOpen(false)} title="Histórico do Filamento">
                {selectedSpoolForHistory && (() => {
                    const spoolOrders = orders.filter(o => o.filament_id === selectedSpoolForHistory.id);
                    const totalUsed = spoolOrders.reduce((sum, o) => sum + parseFloat(o.filament_weight || 0), 0);
                    const totalProfit = spoolOrders.reduce((sum, o) => sum + parseFloat(o.price || 0), 0);

                    return (
                        <div>
                            <div className="flex items-center gap-4 mb-6 bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                                <FilamentSpool color={selectedSpoolForHistory.color} percent={selectedSpoolForHistory.weight_current / selectedSpoolForHistory.weight_initial} />
                                <div>
                                    <h4 className="font-bold text-white text-lg leading-tight mb-1">
                                        [{selectedSpoolForHistory.material}] {selectedSpoolForHistory.label} · {selectedSpoolForHistory.name}
                                    </h4>
                                    <p className="text-sm text-slate-400">Total impresso: <b className="text-emerald-400">{totalUsed}g</b></p>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Pedidos Vinculados</h5>
                                {spoolOrders.length === 0 ? (
                                    <p className="text-slate-500 text-center py-6">Nenhum pedido usou este rolo ainda.</p>
                                ) : (
                                    spoolOrders.map(order => (
                                        <div key={order.id} className="bg-slate-900/50 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                                            <div className="min-w-0 pr-4">
                                                <p className="font-bold text-slate-200 text-sm truncate">{order.description}</p>
                                                <p className="text-xs text-slate-500 mt-1">{order.client} • {new Date(order.date).toLocaleDateString()}</p>
                                            </div>
                                            <div className="shrink-0 text-right">
                                                <p className="text-sm font-black text-emerald-400">{order.filament_weight}g</p>
                                                <p className="text-[10px] text-slate-500 font-bold">R$ {order.price}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="mt-6 pt-6 border-t border-slate-800 flex justify-between items-center">
                                <span className="text-slate-400 text-xs font-bold uppercase">Receita Gerada</span>
                                <span className="text-lg font-black text-white">R$ {totalProfit.toFixed(2)}</span>
                            </div>
                        </div>
                    );
                })()}
            </Modal>

            {/* Modal de Edição de Link */}
            <Modal isOpen={linkModalOpen} onClose={() => setLinkModalOpen(false)} title="Enviar Link de Pagamento">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(59,130,246,0.4)]">
                        <Icon name="Link" size={28} />
                    </div>
                    <h4 className="font-bold text-white text-lg mb-2">Cobrança de {editingOrder?.client}</h4>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Cole o link de pagamento (Mercado Pago, Pix, Asaas, etc) abaixo. Ele será salvo no pedido e você será redirecionado para enviar no WhatsApp.
                    </p>
                </div>

                <Input
                    label="URL do Pagamento"
                    value={tempLink}
                    onChange={(e) => setTempLink(e.target.value)}
                    placeholder="https://..."
                    autoFocus
                />

                <div className="flex gap-3 mt-8">
                    <Button variant="ghost" className="flex-1 py-3" onClick={() => setLinkModalOpen(false)}>Cancelar</Button>
                    <Button variant="whatsapp" className="flex-[2] py-3 text-sm" onClick={confirmLinkAndSend}>
                        <Icon name="Send" size={18} /> Salvar e Enviar
                    </Button>
                </div>
            </Modal>

            {/* Modal de Finalização / Envio */}
            <Modal isOpen={shippingModalOpen} onClose={() => setShippingModalOpen(false)} title="Finalizar Entrega">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                        <Icon name="Truck" size={28} />
                    </div>
                    <h4 className="font-bold text-white text-lg mb-2">Pedido de {editingOrder?.client}</h4>
                    <p className="text-slate-400 text-sm leading-relaxed">
                        Como este pedido será entregue? Escolha a opção abaixo para gerar a mensagem automática.
                    </p>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                    <button
                        onClick={() => setShippingMethod('pickup')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${shippingMethod === 'pickup' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800'}`}
                    >
                        <Icon name="Store" size={20} />
                        <span className="text-xs font-bold">Retirada</span>
                    </button>
                    <button
                        onClick={() => setShippingMethod('correios')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${shippingMethod === 'correios' ? 'bg-blue-500/20 border-blue-500/50 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800'}`}
                    >
                        <Icon name="Package" size={20} />
                        <span className="text-xs font-bold">Correios</span>
                    </button>
                    <button
                        onClick={() => setShippingMethod('arrange')}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${shippingMethod === 'arrange' ? 'bg-purple-500/20 border-purple-500/50 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.2)]' : 'bg-slate-800/40 border-slate-700/50 text-slate-400 hover:bg-slate-800'}`}
                    >
                        <Icon name="MessageCircle" size={20} />
                        <span className="text-xs font-bold">Combinar</span>
                    </button>
                </div>

                {shippingMethod === 'correios' && (
                    <div className="animate-fade-in">
                        <Input
                            label="Código de Rastreio"
                            value={trackingCode}
                            onChange={(e) => setTrackingCode(e.target.value)}
                            placeholder="Ex: BR123456789BR"
                            autoFocus
                        />
                    </div>
                )}

                <div className="flex gap-3 mt-8">
                    <Button variant="ghost" className="flex-1 py-3" onClick={() => setShippingModalOpen(false)}>Cancelar</Button>
                    <Button
                        variant="whatsapp"
                        className="flex-[2] py-3 text-sm"
                        onClick={confirmShippingAndSend}
                        disabled={shippingMethod === 'correios' && !trackingCode.trim()}
                    >
                        <Icon name="Send" size={18} /> Avisar Cliente
                    </Button>
                </div>
            </Modal>

            {/* Loading Overlay Global */}
            {isLoading && (
                <div className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-md flex items-center justify-center transition-opacity">
                    <div className="bg-slate-900/90 p-8 rounded-3xl border border-white/10 shadow-2xl flex flex-col items-center gap-6">
                        <div className="relative">
                            <div className="w-16 h-16 border-4 border-slate-700 rounded-full"></div>
                            <div className="absolute top-0 left-0 w-16 h-16 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Icon name="Box" size={20} className="text-emerald-500 animate-pulse" />
                            </div>
                        </div>
                        <span className="text-emerald-400 font-bold tracking-[0.2em] text-xs uppercase animate-pulse">Sincronizando...</span>
                    </div>
                </div>
            )}
        </div>
    );
}

function PriceCalculator({filaments}) {
    const defaults={weight:20,time:2,quantity:1,multicolor:false,purge:3,electricity:0.9146,power:95,machinePerHour:0.50,labor:6,markup:3};
    const [form,setForm]=useState(()=>{
        try{return {...defaults,...JSON.parse(localStorage.getItem('nollie-price-calculator-v1')||'{}')}}catch{return defaults}
    });
    const [filamentId,setFilamentId]=useState(()=>localStorage.getItem('nollie-price-filament-v1')||'');
    const selected=filaments.find(f=>f.id===filamentId) || filaments.find(f=>f.weight_current>0);
    const grams=Number(form.weight)||0;
    const purge=form.multicolor?(Number(form.purge)||0):0;
    const totalGrams=grams+purge;
    const hours=Number(form.time)||0;
    const materialCost=selected&&selected.weight_initial>0?totalGrams*selected.cost/selected.weight_initial:0;
    const energyKwh=hours*(Number(form.power)||0)/1000;
    const energyCost=energyKwh*(Number(form.electricity)||0);
    const machineCost=hours*(Number(form.machinePerHour)||0);
    const laborCost=Number(form.labor)||0;
    const quantity=Math.max(1,Math.floor(Number(form.quantity)||1));
    const variableCost=materialCost+energyCost+machineCost;
    const totalCost=variableCost*quantity+laborCost;
    const additionalUnit=Math.max(10,variableCost*Math.max(3,Number(form.markup)||3));
    const suggested=additionalUnit*quantity+laborCost;
    const firstUnit=additionalUnit+laborCost;
    const margin=suggested>0?(suggested-totalCost)/suggested*100:0;
    function update(key,value){const next={...form,[key]:value};setForm(next);localStorage.setItem('nollie-price-calculator-v1',JSON.stringify(next))}
    return <section className="max-w-6xl mx-auto w-full animate-fade-in pb-12 space-y-6">
        <header><h1 className="text-3xl font-black text-white">Calculadora de preço</h1><p className="text-slate-400 mt-2">Estime o custo real do material, energia e uso da impressora, e defina um preço com lucro.</p></header>
        <div className="grid xl:grid-cols-[1.2fr_.8fr] gap-6">
            <div className="rounded-2xl border border-slate-700 bg-slate-900/70 p-5 sm:p-7 space-y-5">
                <h2 className="font-bold text-lg">Dados da peça</h2>
                <Select label="Filamento usado" value={selected?.id||''} onChange={e=>{setFilamentId(e.target.value);localStorage.setItem('nollie-price-filament-v1',e.target.value)}}>
                    {!filaments.some(f=>f.weight_current>0)&&<option value="">Cadastre rolos no Estoque</option>}
                    {filaments.filter(f=>f.weight_current>0).map(f=><option key={f.id} value={f.id}>{f.label} · {f.material} · R$ {(f.cost/f.weight_initial*1000).toFixed(2)}/kg</option>)}
                </Select>
                <div className="grid sm:grid-cols-2 gap-4"><Input label="Peso da peça (g)" type="number" min="0" step="0.1" value={form.weight} onChange={e=>update('weight',e.target.value)}/><Input label="Tempo de impressão (horas)" type="number" min="0" step="0.1" value={form.time} onChange={e=>update('time',e.target.value)}/><Input label="Quantidade no pedido" type="number" min="1" step="1" value={form.quantity} onChange={e=>update('quantity',e.target.value)}/></div>
                <label className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/50 p-4"><input type="checkbox" checked={form.multicolor} onChange={e=>update('multicolor',e.target.checked)} className="h-5 w-5 accent-emerald-400"/><span><strong>Impressão multicolor</strong><span className="block text-sm text-slate-400">Inclui material de purga no custo.</span></span></label>
                {form.multicolor&&<Input label="Purga e descarte estimados (g)" type="number" min="0" step="0.1" value={form.purge} onChange={e=>update('purge',e.target.value)}/>}
            </div>
            <div className="rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-slate-900 to-emerald-950/35 p-5 sm:p-7 space-y-4">
                <h2 className="font-bold text-lg">Preço calculado</h2>
                <div className="grid grid-cols-2 gap-3"><Metric label="Filamento / peça" value={money(materialCost)}/><Metric label="Energia / peça" value={money(energyCost)}/><Metric label="Uso da impressora / peça" value={money(machineCost)}/><Metric label="Preparo e embalagem / pedido" value={money(laborCost)}/><Metric label="Custo total do pedido" value={money(totalCost)}/></div>
                <div className="rounded-xl bg-slate-950/70 p-4"><span className="text-sm text-slate-400">Primeira peça</span><strong className="block text-2xl text-white mt-1">{money(firstUnit)}</strong><span className="text-xs text-slate-500">Inclui preparo e embalagem, cobrados uma vez.</span></div>
                <div className="rounded-xl bg-emerald-400/10 border border-emerald-300/20 p-4"><span className="text-sm text-emerald-100">Cada unidade adicional · pedido total</span><strong className="block text-3xl text-emerald-300 mt-1">{money(additionalUnit)} · {money(suggested)}</strong><span className="text-xs text-emerald-100/70">Lucro bruto no pedido {money(suggested-totalCost)} · margem {margin.toFixed(0)}%</span></div>
            <p className="text-xs text-slate-400">O preparo e a embalagem são cobrados uma vez por pedido. Cada unidade cobre pelo menos 3× o custo de material, energia e máquina, com piso de R$ 10. O frete é calculado à parte.</p>
            </div>
        </div>
        <details className="rounded-2xl border border-slate-700 bg-slate-900/60 p-5"><summary className="cursor-pointer font-semibold">Ajustar parâmetros de energia, máquina e margem</summary>
            <p className="text-sm text-slate-400 mt-3 mb-4">Valores iniciais estimados. Ajuste a tarifa usando sua conta de luz e o custo por hora conforme manutenção, depreciação e desgaste.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"><Input label="Energia (R$/kWh)" type="number" min="0" step="0.0001" value={form.electricity} onChange={e=>update('electricity',e.target.value)}/><Input label="Potência média (W)" type="number" min="0" step="1" value={form.power} onChange={e=>update('power',e.target.value)}/><Input label="Desgaste e manutenção (R$/h)" type="number" min="0" step="0.05" value={form.machinePerHour} onChange={e=>update('machinePerHour',e.target.value)}/><Input label="Preparo e embalagem (R$/pedido)" type="number" min="0" step="0.5" value={form.labor} onChange={e=>update('labor',e.target.value)}/><Input label="Multiplicador de custo (mínimo 3×)" type="number" min="3" step="0.1" value={form.markup} onChange={e=>update('markup',e.target.value)}/></div>
            <p className="text-xs text-slate-500 mt-4">Referência inicial Bambu Lab A1 com PLA: cerca de 95 W médios. Energia inicial R$ 0,9146/kWh, média Brasil publicada para 2026. O multiplicador calcula preço sobre custo total, não só sobre o filamento.</p>
        </details>
    </section>
}

function money(value){return (Number.isFinite(value)?value:0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function Metric({label,value}){return <div className="rounded-xl bg-slate-950/55 p-3"><span className="text-xs text-slate-400">{label}</span><strong className="block mt-1 text-white">{value}</strong></div>}
