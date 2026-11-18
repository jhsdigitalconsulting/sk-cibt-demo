import { FC } from "react";

export interface HelloWorldProps {
  name: string;
}

const HelloWorld: FC<HelloWorldProps> = ({ name }) => {
  return (
    <div className="px-4 py-6 text-center">
      <p className="font-serif text-3xl font-bold text-theme-heading">
        Hello, {name || "World"}!
      </p>
    </div>
  );
};

export { HelloWorld };
export default HelloWorld;
