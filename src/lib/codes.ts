// BR-01/BR-02: kode bisnis diturunkan dari primary key.
export const formatAssignmentCode = (id: number) => "ASG-" + String(id).padStart(5, "0");
export const formatActivityCode = (id: number) => "ACT-" + String(id).padStart(5, "0");
