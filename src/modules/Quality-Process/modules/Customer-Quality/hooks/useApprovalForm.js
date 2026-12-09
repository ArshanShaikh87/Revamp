import { useCallback, useEffect, useState } from 'react';
import { getComplaintDetail } from '../../../services/customer/complaintApi';
import { getDefectCategories, getDefectClasses, getDefectTypes, saveApproval } from '../../../services/customer/approvalApi';
import { EMPTY_NO_8D_JSON, NO_8D_CATEGORIES } from '../constants/approvalConstants';
import { validateApproval } from '../utils/approvalValidation';
import { toLegacyDate } from '../utils/dateUtils';

const str = (value) => (value === null || value === undefined ? '' : String(value));
const flag = (value) => Boolean(Number(value));

const EMPTY_FORM = {
  compType: '', compDue: '', compNatu: '', bussiCenter: '', processName: '', custRisk: '',
  defectCategory: '', defectType: '', defectClass: '',
  compSamp: false, samplReqDate: '', samplReciptDate: '',
  approve8d: '1',
  keepRetained: false, retainedChecked: false, retainedText: '',
  prodLogChecked: false, prodLogText: '', controlsText: '', adequately: false,
};

/** Legacy noti_for_appr(): saved row -> form values. 8D defaults to Yes when nothing is saved yet. */
const toForm = (row) => ({
  compType: str(row.n_comp_type), compDue: str(row.n_comp_due), compNatu: str(row.n_comp_natu),
  bussiCenter: str(row.n_bussi_center), processName: str(row.n_proces_name), custRisk: str(row.n_cost_risk),
  defectCategory: str(row.s_defect_cat_name), defectType: str(row.s_defect_typ), defectClass: str(row.s_defect_cls),
  compSamp: flag(row.n_comp_samp), samplReqDate: str(row.s_sampl_req_date), samplReciptDate: str(row.s_sampl_recipt_date),
  approve8d: row.n_8d_approval === null || row.n_8d_approval === undefined ? '1' : str(row.n_8d_approval),
  keepRetained: flag(row.n_keep_retained_sample), retainedChecked: flag(row.n_keep_retained_sample_checked),
  retainedText: str(row.s_keep_retained_text), prodLogChecked: flag(row.n_prod_log_book_radio),
  prodLogText: str(row.s_prod_log_book_text), controlsText: str(row.s_current_control_text), adequately: flag(row.n_adequet_radio),
});

const todayDDMMYYYY = () => {
  const d = new Date();
  return toLegacyDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
};

/** State + load/save of the approval page (legacy appr_noti.html + noti_for_appr + fill_data_appr). */
export default function useApprovalForm({ ncpNo, userId, toast }) {
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({}); // { fieldName: message }, shown next to each field
  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);
  const [classes, setClasses] = useState([]);

  const load = useCallback(async () => {
    if (!ncpNo) return;
    setStatus('loading');
    try {
      const row = await getComplaintDetail(ncpNo);
      if (!row) {
        setStatus('error');
        return;
      }
      setDetail(row);
      setForm(toForm(row));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [ncpNo]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    getDefectCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  // Dependent dropdowns: category -> types -> classes
  useEffect(() => {
    if (!form.defectCategory) return undefined;
    let cancelled = false;
    getDefectTypes(form.defectCategory).then((list) => !cancelled && setTypes(list)).catch(() => !cancelled && setTypes([]));
    return () => { cancelled = true; };
  }, [form.defectCategory]);

  useEffect(() => {
    if (!form.defectCategory || !form.defectType) return undefined;
    let cancelled = false;
    getDefectClasses(form.defectCategory, form.defectType).then((list) => !cancelled && setClasses(list)).catch(() => !cancelled && setClasses([]));
    return () => { cancelled = true; };
  }, [form.defectCategory, form.defectType]);

  const setField = useCallback((name, value) => {
    setErrors((current) => {
      if (!(name in current)) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === 'defectCategory') Object.assign(next, { defectType: '', defectClass: '' });
      if (name === 'defectType') next.defectClass = '';
      if (name === 'keepRetained' && !value) Object.assign(next, { retainedChecked: false, retainedText: '' });
      if (name === 'retainedChecked' && !value) next.retainedText = '';
      if (name === 'prodLogChecked' && !value) next.prodLogText = '';
      return next;
    });
  }, []);

  /** Legacy getForm8D_appr(): "No" is only allowed for some defect categories, otherwise it goes back to "Yes". */
  const setApprove8d = (value) => {
    if (value === '0' && !NO_8D_CATEGORIES.includes(form.defectCategory)) {
      toast.warning(`Your defect category should be one of these: ${NO_8D_CATEGORIES.join(', ')}`);
      return;
    }
    if (value === '1' && NO_8D_CATEGORIES.includes(form.defectCategory)) {
      toast.info('Please fill further complaint details, add batch details under the complaint and click Save.');
    }
    setField('approve8d', value);
  };

  /** Returns the name of the first invalid field when validation fails (so the page can show it), otherwise nothing. */
  const save = async () => {
    const found = validateApproval(form);
    setErrors(found);
    const [firstInvalidField] = Object.keys(found);
    if (firstInvalidField) {
      toast.warning('Please correct the highlighted fields.');
      return firstInvalidField;
    }
    if (form.approve8d === '0') {
      toast.warning('The "No 8D" reasons table is not migrated yet (next step).');
      return null;
    }

    setSaving(true);
    try {
      await saveApproval({
        ncp_no: ncpNo,
        comp_type: form.compType, comp_due: form.compDue, comp_natu: form.compNatu, bussi_center: form.bussiCenter,
        defect_category: form.defectCategory, defect_typ: form.defectType, defect_cls: form.defectClass,
        proces_name: form.processName, cost_risk: form.custRisk,
        comp_samp: form.compSamp, sampl_req_date: form.samplReqDate, sampl_recipt_date: form.samplReciptDate,
        n_8d_approval: form.approve8d, s_no_reasion_8d_json: EMPTY_NO_8D_JSON,
        chk_retained: form.keepRetained, if_retained_chk_true: form.retainedChecked, retained: form.retainedText,
        chk_production: form.prodLogChecked, production: form.prodLogText,
        controls_defct: form.controlsText, chk_adequtely: form.adequately,
        s_closure_date: todayDDMMYYYY(), uid: userId,
      });
      toast.success('Record saved successfully. For 8D analysis click on Start 8D.');
      await load();
    } catch {
      toast.error('Could not save the record. Please try again.');
    } finally {
      setSaving(false);
    }
    return null;
  };

  return { detail, form, status, saving, errors, categories, types, classes, setField, setApprove8d, save, reload: load };
}