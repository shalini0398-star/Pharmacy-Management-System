import Spinner from "./Spinner";

function PageLoader({ text = "Loading..." }) {
  return (
    <div className="page-container flex flex-col items-center justify-center py-24 text-center">
      <Spinner className="size-9 text-primary" />
      <p className="mt-4 text-sm text-muted">{text}</p>
    </div>
  );
}

export default PageLoader;
