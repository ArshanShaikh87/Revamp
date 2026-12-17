import React from 'react';
import { PROBLEM_SCOPES, PROBLEM_SEVERITIES, orDash, toContainmentRows, toReportProblem, toTeamRows } from '../../utils/report';
import styles from './ReportDisplay.module.css';

const MARK = 'X';

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {children}
    </section>
  );
}

/** A list of "label: value" pairs; every value is shown as text. */
function Facts({ items }) {
  return (
    <table className={styles.table}>
      <tbody>
        {items.map(({ label, value }) => (
          <tr key={label}>
            <th scope="row" className={styles.label}>{label}</th>
            <td>{orDash(value)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ChoiceList({ title, options, selected }) {
  return (
    <div className={styles.choices}>
      <h4 className={styles.choicesTitle}>{title}</h4>
      <ul>
        {options.map(({ value, label }) => (
          <li key={value}><span className={styles.mark}>{selected === value ? MARK : ''}</span> {label}</li>
        ))}
      </ul>
    </div>
  );
}

const emptyRow = (columns, message) => (
  <tr><td colSpan={columns} className={styles.empty}>{message}</td></tr>
);

/** Top of the report: notification details and the batches of the delivery. */
export function ReportHeader({ record, batches }) {
  return (
    <Section title="Notification">
      <Facts
        items={[
          { label: 'SAP Notification number', value: record.s_ncp_no },
          { label: 'Notification Creation Date / complaint received', value: record.d_cmplt_rcv_date },
          { label: 'Plant', value: record.Plant_name },
          { label: 'Delivery No', value: record.s_delivery_no },
          { label: 'Customer Name', value: record.s_cust_name },
          { label: 'Material Code / Product #', value: record.s_compl_on_mat_code },
          { label: 'Product Name', value: record.s_compl_on_mat_desc },
          { label: 'Complaint description', value: record.s_defect_text },
        ]}
      />
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Batch No</th><th>Production Order Number</th><th>Work Center Name</th><th>Complaint from shift</th><th>Date complaint lot produced</th>
            </tr>
          </thead>
          <tbody>
            {batches.length === 0 && emptyRow(5, 'No batch details available')}
            {batches.map((batch, index) => (
              <tr key={`${batch.s_batch_no}-${index}`}>
                <td>{orDash(batch.s_batch_no)}</td>
                <td>{orDash(batch.n_prod_ordr_no)}</td>
                <td>{orDash(batch.s_work_centr_name)}</td>
                <td>{orDash(batch.s_cmplt_frm_shift)}</td>
                <td>{orDash(batch.s_date_cmplt_lot_produc)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

export function D0Section({ record }) {
  return (
    <Section title="D0 | PROBLEM ASSESSMENT">
      <div className={styles.choiceGrid}>
        <ChoiceList title="Problem Scope" options={PROBLEM_SCOPES.map((scope) => ({ value: scope, label: scope }))} selected={record.s_problem_scope} />
        <ChoiceList title="Problem Severity" options={PROBLEM_SEVERITIES} selected={record.s_problem_severity} />
      </div>
      <Facts
        items={[
          { label: 'Problem Source - Essel Process', value: record.s_problem_in_house },
          { label: 'Problem Source - Customer', value: record.s_problem_by_customer },
          { label: 'Problem Source - Other', value: record.s_problem_by_other },
          { label: '% Defect - Present Scrap %', value: record.s_present_ppm },
          { label: 'Process History - Process Audit Rating / Score', value: record.s_pro_audit_rating_score },
        ]}
      />
    </Section>
  );
}

export function D1Section({ team }) {
  const rows = toTeamRows(team);
  return (
    <Section title="D1 | TEAM FORMATION">
      <table className={styles.table}>
        <thead><tr><th>Name</th><th>Department</th></tr></thead>
        <tbody>
          {rows.length === 0 && emptyRow(2, 'No team members added')}
          {rows.map((member) => (
            <tr key={member.name}><td>{member.name}</td><td>{orDash(member.department)}</td></tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

export function D2Section({ record }) {
  const problem = toReportProblem(record.s_problem_defination);
  return (
    <Section title="D2 | PROBLEM DEFINITION">
      {problem.description && <p className={styles.description}>{problem.description}</p>}
      {problem.images.length > 0 && (
        <div className={styles.images}>
          {problem.images.map((source, index) => <img key={index} src={source} alt={`Problem definition ${index + 1}`} />)}
        </div>
      )}
      <Facts items={problem.breakdown} />
    </Section>
  );
}

export function D3Section({ containment }) {
  const rows = toContainmentRows(containment);
  return (
    <Section title="D3 | CONTAINMENT ACTION / SHORT TERM ACTION">
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead><tr><th>Sr. no.</th><th>What</th><th>When</th><th>Who</th><th>Department</th><th>Remarks</th></tr></thead>
          <tbody>
            {rows.length === 0 && emptyRow(6, 'No containment actions added')}
            {rows.map((row) => (
              <tr key={row.number}>
                <td>{row.number}</td><td>{orDash(row.what)}</td><td>{orDash(row.when)}</td><td>{orDash(row.who)}</td><td>{orDash(row.department)}</td><td>{orDash(row.remarks)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}