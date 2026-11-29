import { useEffect, useState } from 'react';
import { getFwcReports } from '../data/fwcService.js';

export default function useFwcReports() {
  const [reports, setReports] = useState([]);
  useEffect(() => {
    let active = true;
    getFwcReports().then((list) => active && setReports(list));
    return () => {
      active = false;
    };
  }, []);
  return reports;
}
