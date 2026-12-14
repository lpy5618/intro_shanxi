import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ShanxiPrimer } from "./ShanxiPrimer.js";

afterEach(cleanup);
describe("Shanxi orientation", () => {
  it("locates the province and provides cultural context without requiring game knowledge", () => {
    render(<ShanxiPrimer locale="en" />);
    expect(screen.getByRole("heading", { name: "Where in China is Shanxi?" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Not Shaanxi or Xi'an" })).toBeInTheDocument();
    expect(screen.getByTestId("shanxi-primer")).toHaveTextContent("northern China");
    expect(screen.getByTestId("shanxi-primer")).toHaveTextContent("not required background knowledge");
    expect(screen.getByTestId("shanxi-primer")).toHaveTextContent("618-907");
  });
  it("also provides Chinese orientation", () => {
    render(<ShanxiPrimer locale="zh" />);
    expect(screen.getByRole("heading", { name: "山西在哪里，又为什么值得看？" })).toBeInTheDocument();
  });
});
