import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { liveQuery } from 'dexie';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  writeBatch,
  getDoc,
  setDoc,
} from 'firebase/firestore';
import type { CompanyInfo, Product, Sale, StorageMode } from '../types';
import { localDb } from '../lib/db';
import { getFirebaseInstances, initFirebase, isFirebaseConfigured } from '../lib/firebase';

export interface DataContextValue {
  mode: StorageMode;
  ready: boolean;
  networkOnline: boolean;
  products: Product[];
  sales: Sale[];
  company: CompanyInfo | null;
  saveProduct: (input: Omit<Product, 'id'> & { id?: string }) => Promise<string>;
  deleteProduct: (id: string) => Promise<void>;
  recordSale: (params: {
    sale: Omit<Sale, 'id'>;
    productId: string;
    newQuantity: number;
  }) => Promise<void>;
  deleteSale: (sale: Sale) => Promise<void>;
  saveCompany: (info: Omit<CompanyInfo, 'id'>) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

function useBrowserOnline() {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  useEffect(() => {
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);
  return online;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const mode: StorageMode = isFirebaseConfigured() ? 'firebase' : 'local';
  const networkOnline = useBrowserOnline();
  const [ready, setReady] = useState(mode === 'local');
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [company, setCompany] = useState<CompanyInfo | null>(null);

  useEffect(() => {
    if (mode === 'local') {
      setReady(true);
      const subs = [
        liveQuery(() => localDb.products.toArray()).subscribe(setProducts),
        liveQuery(() => localDb.sales.orderBy('timestamp').reverse().toArray()).subscribe(setSales),
        liveQuery(() => localDb.settings.toCollection().first()).subscribe((c) =>
          setCompany(c ?? null),
        ),
      ];
      return () => subs.forEach((s) => s.unsubscribe());
    }

    let cancelled = false;
    let unsubs: Array<() => void> = [];

    (async () => {
      try {
        const { auth, firestore } = await initFirebase();
        if (cancelled) return;

        const u = auth.currentUser?.uid;
        if (!u) {
          setReady(true);
          return;
        }

        unsubs.push(
          onSnapshot(collection(firestore, 'users', u, 'products'), (snap) => {
            const list: Product[] = [];
            snap.forEach((d) => {
              const data = d.data() as Omit<Product, 'id'>;
              list.push({ ...data, id: d.id });
            });
            list.sort((a, b) => b.createdAt - a.createdAt);
            setProducts(list);
          }),
        );

        const salesQ = query(
          collection(firestore, 'users', u, 'sales'),
          orderBy('timestamp', 'desc'),
        );
        unsubs.push(
          onSnapshot(salesQ, (snap) => {
            const list: Sale[] = [];
            snap.forEach((d) => {
              const data = d.data() as Omit<Sale, 'id'>;
              list.push({ ...data, id: d.id });
            });
            setSales(list);
          }),
        );

        const companyRef = doc(firestore, 'users', u, 'meta', 'company');
        unsubs.push(
          onSnapshot(companyRef, (snap) => {
            if (!snap.exists()) {
              setCompany(null);
              return;
            }
            setCompany({ id: snap.id, ...(snap.data() as Omit<CompanyInfo, 'id'>) });
          }),
        );

        setReady(true);
      } catch (e) {
        console.error(e);
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
      unsubs.forEach((fn) => fn());
    };
  }, [mode]);

  const saveProduct = useCallback(
    async (input: Omit<Product, 'id'> & { id?: string }) => {
      if (mode === 'local') {
        const id = input.id ?? crypto.randomUUID();
        const row: Product = {
          id,
          name: input.name,
          type: input.type,
          quantity: input.quantity,
          weight: input.weight,
          price: input.price,
          priceBox: input.priceBox,
          minStock: input.minStock,
          canBeSoldByBox: input.canBeSoldByBox,
          createdAt: input.createdAt,
        };
        await localDb.products.put(row);
        return id;
      }

      const { firestore, auth } = getFirebaseInstances();
      const u = auth.currentUser?.uid;
      if (!u) throw new Error('Sessão indisponível');
      const id = input.id ?? crypto.randomUUID();
      const ref = doc(firestore, 'users', u, 'products', id);
      const payload: Omit<Product, 'id'> = {
        name: input.name,
        type: input.type,
        quantity: input.quantity,
        weight: input.weight,
        price: input.price,
        priceBox: input.priceBox,
        minStock: input.minStock,
        canBeSoldByBox: input.canBeSoldByBox,
        createdAt: input.createdAt,
      };
      await setDoc(ref, payload);
      return id;
    },
    [mode],
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      if (mode === 'local') {
        await localDb.products.delete(id);
        return;
      }
      const { firestore, auth } = getFirebaseInstances();
      const u = auth.currentUser?.uid;
      if (!u) throw new Error('Sessão indisponível');
      await deleteDoc(doc(firestore, 'users', u, 'products', id));
    },
    [mode],
  );

  const recordSale = useCallback(
    async (params: { sale: Omit<Sale, 'id'>; productId: string; newQuantity: number }) => {
      if (mode === 'local') {
        await localDb.transaction('rw', localDb.products, localDb.sales, async () => {
          const saleId = crypto.randomUUID();
          await localDb.sales.put({ ...params.sale, id: saleId });
          await localDb.products.update(params.productId, { quantity: params.newQuantity });
        });
        return;
      }
      const { firestore, auth } = getFirebaseInstances();
      const u = auth.currentUser?.uid;
      if (!u) throw new Error('Sessão indisponível');
      const saleId = crypto.randomUUID();
      const batch = writeBatch(firestore);
      batch.set(doc(firestore, 'users', u, 'sales', saleId), params.sale);
      batch.update(doc(firestore, 'users', u, 'products', params.productId), {
        quantity: params.newQuantity,
      });
      await batch.commit();
    },
    [mode],
  );

  const deleteSale = useCallback(
    async (sale: Sale) => {
      if (mode === 'local') {
        await localDb.transaction('rw', localDb.products, localDb.sales, async () => {
          const product = await localDb.products.get(sale.productId);
          if (product) {
            await localDb.products.update(sale.productId, {
              quantity: product.quantity + sale.quantity,
            });
          }
          await localDb.sales.delete(sale.id);
        });
        return;
      }
      const { firestore, auth } = getFirebaseInstances();
      const u = auth.currentUser?.uid;
      if (!u) throw new Error('Sessão indisponível');
      const productRef = doc(firestore, 'users', u, 'products', sale.productId);
      const saleRef = doc(firestore, 'users', u, 'sales', sale.id);
      const pSnap = await getDoc(productRef);
      const batch = writeBatch(firestore);
      if (pSnap.exists()) {
        const q = (pSnap.data() as Product).quantity + sale.quantity;
        batch.update(productRef, { quantity: q });
      }
      batch.delete(saleRef);
      await batch.commit();
    },
    [mode],
  );

  const saveCompany = useCallback(
    async (info: Omit<CompanyInfo, 'id'>) => {
      if (mode === 'local') {
        const existing = await localDb.settings.toCollection().first();
        const row: CompanyInfo = {
          id: existing?.id ?? 'company',
          ...info,
          updatedAt: info.updatedAt,
        };
        await localDb.settings.put(row);
        return;
      }
      const { firestore, auth } = getFirebaseInstances();
      const u = auth.currentUser?.uid;
      if (!u) throw new Error('Sessão indisponível');
      await setDoc(doc(firestore, 'users', u, 'meta', 'company'), info);
    },
    [mode],
  );

  const value = useMemo<DataContextValue>(
    () => ({
      mode,
      ready,
      networkOnline,
      products,
      sales,
      company,
      saveProduct,
      deleteProduct,
      recordSale,
      deleteSale,
      saveCompany,
    }),
    [
      mode,
      ready,
      networkOnline,
      products,
      sales,
      company,
      saveProduct,
      deleteProduct,
      recordSale,
      deleteSale,
      saveCompany,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData deve ser usado dentro de DataProvider');
  return ctx;
}
