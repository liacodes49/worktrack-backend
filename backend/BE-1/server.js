
import "dotenv/config";
import app from "./src/app.js";

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`BE-1 server running on port ${PORT}`);
});
