import { useLanguage } from '../../core/i18n';
import style from './style.module.css'

function LoadRoute() {
    const lang = useLanguage();
    return (
        <div className={style.box}>
            LoadRoute {lang.hello}
        </div>
    )
}

export default LoadRoute;