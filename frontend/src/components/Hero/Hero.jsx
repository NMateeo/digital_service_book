import styles from "./Hero.module.css"
import { Wrapper } from "../Wrapper/Wrapper"

export function Hero({heroImage}) {
    return (
        <div className={styles.hero} style={{backgroundImage: `url(${heroImage})`}}>
            <Wrapper>
                <div className={styles.contentWrapper}>
                    <h2>Cyfrowa Książka Serwisowa</h2>
                    <div className={styles.line} />
                    <button>Sprawdź bazę pojazdów</button>
                </div>
            </Wrapper>
        </div>
    )
}