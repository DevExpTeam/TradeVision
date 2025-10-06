// import {
//     ReactNode,
//     Fragment,
//     useEffect,
//     Children,
//     isValidElement,
//     forwardRef,
//     useRef,
//     useState,
//     CSSProperties
// } from 'react';
// import { Transition, TransitionStatus } from 'react-transition-group';
// import { useTheme } from '@mui/material/styles';
// import CircularProgress from '@mui/material/CircularProgress';
// import Typography from '@mui/material/Typography';
// import {
//     ContentWrapper,
//     LoadingWrapper,
//     NavWrapper,
//     Nav,
//     StyledDivider,
//     ContentContainer
// } from '../../common/content-with-sider-nav/styled';

// interface ContentWithSiderNavProps {
//     children?: ReactNode;
//     header?: ReactNode;
// }

// function ContentWithSiderNav({ children, header }: ContentWithSiderNavProps) {
//     const refs = useRef<{ [key: string]: HTMLElement }>({});
//     const [navs, setNavs] = useState<string[]>([]);
//     const [activeNavIndex, setActiveNavIndex] = useState(0);
//     const [highlight, setHighlight] = useState(false);
//     const [scrollLock, setScrollLock] = useState(false);
//     const [scrollEle, setScrollEle] = useState<HTMLElement>();
//     const theme = useTheme();
//     const navClicked = (index: number, autoScroll = true) => {
//         const ref = refs.current[index];

//         if (autoScroll) {
//             setHighlight(true);
//         }

//         setActiveNavIndex(index);

//         if (scrollEle && autoScroll) {
//             const { top } = ref.getBoundingClientRect() as DOMRect;

//             if (scrollEle.scrollHeight > scrollEle.scrollTop + scrollEle.clientHeight) {
//                 setScrollLock(true);
//             }
//             scrollEle.scrollTo({
//                 top: scrollEle.scrollTop + top - theme.size.header.height,
//                 behavior: 'smooth'
//             });
//         }
//     };
//     const animEnd = () => {
//         setHighlight(false);
//     };
//     const double = (num: number): string => {
//         if (num < 9) {
//             return `0${num}`;
//         }

//         return num.toString();
//     };
//     const cw = useRef(null);

//     useEffect(() => {
//         const navs: string[] = [];

//         Children.forEach(children, (child) => {
//             if (
//                 isValidElement(child) &&
//                 (child as React.ReactElement<ContentWithSiderNavItemProps>).type === ContentWithSiderNavItem
//             ) {
//                 navs.push((child as React.ReactElement<ContentWithSiderNavItemProps>).props.title);
//             }
//         });

//         setNavs(navs);
//     }, []);

//     useEffect(() => {
//         if (typeof window !== 'undefined') {
//             setScrollEle(cw.current || document.documentElement);
//         }
//     }, [navs]);

//     useEffect(() => {
//         if (!scrollEle) {
//             return;
//         }

//         let timer: NodeJS.Timeout;
//         const onScroll = () => {
//             if (timer) {
//                 clearTimeout(timer);
//             }

//             timer = setTimeout(() => {
//                 if (scrollLock) {
//                     setScrollLock(false);
//                 } else {
//                     for (let i = 0; i < Object.keys(refs.current).length; i++) {
//                         const ref = refs.current[i];
//                         const { top, height } = ref.getBoundingClientRect() as DOMRect;
//                         const bottom = scrollEle.scrollTop + top - theme.size.header.height + height;

//                         if (bottom >= scrollEle.scrollTop) {
//                             navClicked(i, false);
//                             break;
//                         }
//                     }
//                 }
//             }, 200);
//         };

//         window.addEventListener('scroll', onScroll, false);

//         return () => {
//             window.removeEventListener('scroll', onScroll);
//             clearTimeout(timer);
//         };
//     }, [scrollEle, scrollLock]);

//     if (navs.length === 0) {
//         return (
//             <LoadingWrapper>
//                 <CircularProgress />
//                 <Typography variant={'caption'} color={theme.palette.grey.A200} pt={3}>
//                     page loading ……
//                 </Typography>
//             </LoadingWrapper>
//         );
//     }
//     return (
//         <ContentWrapper>
//             {navs.length > 0 && (
//                 <NavWrapper>
//                     {navs.map((title, key) => (
//                         <Nav key={key} active={activeNavIndex === key} title={title} onClick={() => navClicked(key)}>
//                             <sub>
//                                 <b>{double(key + 1)}</b>
//                             </sub>
//                             <span>{title}</span>
//                         </Nav>
//                     ))}
//                 </NavWrapper>
//             )}
//             <StyledDivider orientation={'vertical'} flexItem />
//             <ContentContainer ref={cw}>
//                 {header}
//                 {Children.map(children, (child, index) => {
//                     if (isValidElement(child) && child.type === ContentWithSiderNavItem) {
//                         return (
//                             <ContentWithSiderNavContent
//                                 ref={(ref) => {
//                                     refs.current[index] = ref as HTMLElement;
//                                 }}
//                                 highlight={activeNavIndex === index && highlight}
//                                 onAnimEnd={animEnd}
//                             >
//                                 {child}
//                             </ContentWithSiderNavContent>
//                         );
//                     } else {
//                         return null;
//                     }
//                 })}
//             </ContentContainer>
//         </ContentWrapper>
//     );
// }

// interface ContentWithSiderNavItemProps {
//     children: ReactNode;
//     title: string;
// }

// function ContentWithSiderNavItem({ children }: ContentWithSiderNavItemProps) {
//     return <Fragment>{children}</Fragment>;
// }

// ContentWithSiderNav.Item = ContentWithSiderNavItem;

// interface ContentWithSiderNavContentProps {
//     children: ReactNode;
//     highlight: boolean;
//     onAnimEnd: () => void;
// }

// const ContentWithSiderNavContent = forwardRef<HTMLDivElement, ContentWithSiderNavContentProps>(
//     ({ children, highlight, onAnimEnd }, ref) => {
//         const animRef = useRef(null);
//         const animDuration = 1200;
//         const defaultStyle: CSSProperties = {
//             backgroundColor: '#2a2d36',
//             position: 'absolute',
//             zIndex: -1,
//             top: 0,
//             right: 0,
//             left: 0,
//             bottom: 0,
//             transition: `opacity ${animDuration}ms ease-in-out`,
//             opacity: 0
//         };
//         const transitionStyles: Record<TransitionStatus, CSSProperties> = {
//             unmounted: { opacity: 1 },
//             entering: { opacity: 0.7 },
//             entered: { opacity: 1 },
//             exiting: { opacity: 0 },
//             exited: { opacity: 0 }
//         };

//         return (
//             <div ref={ref} style={{ position: 'relative', zIndex: 1 }}>
//                 {children}
//                 <Transition nodeRef={animRef} in={highlight} timeout={animDuration} onEntered={onAnimEnd}>
//                     {(status) => (
//                         <div
//                             ref={animRef}
//                             className={'transition'}
//                             style={{ ...defaultStyle, ...transitionStyles[status] }}
//                         />
//                     )}
//                 </Transition>
//             </div>
//         );
//     }
// );
// ContentWithSiderNavContent.displayName = 'ContentWithSiderNavContent';

// export default ContentWithSiderNav;
