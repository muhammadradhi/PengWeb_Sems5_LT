import { useCallback, useEffect, useState } from "react";

export const useData = (ambil) => {
  const [state, setState] = useState({ sumber: null, data: null, error: "" });

  useEffect(() => {
    let aktif = true;
    ambil()
      .then((data) => aktif && setState({ sumber: ambil, data, error: "" }))
      .catch((err) => aktif && setState((lama) => ({ ...lama, sumber: ambil, error: err.message })));
    return () => {
      aktif = false;
    };
  }, [ambil]);

  const muatUlang = useCallback(async () => {
    try {
      const data = await ambil();
      setState({ sumber: ambil, data, error: "" });
    } catch (err) {
      setState((lama) => ({ ...lama, error: err.message }));
    }
  }, [ambil]);

  return {
    data: state.data,
    error: state.error,
    memuat: state.sumber !== ambil,
    muatUlang,
  };
};
