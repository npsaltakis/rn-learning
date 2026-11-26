type Status = "loading" | "error" | "empty" | "ready";

type StatusMessageProps = {
  status: Status;
};

const StatusMessage = ({ status }: StatusMessageProps) => {
  let content;

  if (status === "loading") {
    content = <p>Φόρτωση…</p>;
  } else if (status === "error") {
    content = <p>Σφάλμα!</p>;
  } else if (status === "empty") {
    content = <p>Δεν υπάρχουν δεδομένα</p>;
  } else {
    content = <p>Έτοιμο</p>;
  }

  return <div>{content}</div>;
};

export default StatusMessage;