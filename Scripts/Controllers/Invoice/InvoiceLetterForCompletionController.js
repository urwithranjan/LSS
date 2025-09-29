lssMvcApp.controllerProvider.register("InvoiceLetterForCompletionCtrl", ['$scope', '$controller', '$http', 'commonLssService', function ($scope, $controller, $http, commonLssService) {
    updateTokens();
    //  $scope.$on("fieldSettingsLoaded", function (e, labels) { // LSS-9565 [STARTS: commented this line]
        commonLssService.setTitle("Invoice Letter For Completion");
        $scope.$on("$locationChangeStart", function (event) {
            if (typeof ($scope.frmInvoiceLetterForCompletion) != 'undefined')
                confirmLeavePage(event, $scope.frmInvoiceLetterForCompletion.$dirty, commonLssService.getTarget())
        });
        $scope.Labels = commonLssService.getCurrentLabels();
        var profileData = localStorageService.get("userProfileData");
        var InvoiceId;
        $scope.showMailPanel = false;
        $scope.showReadOnly = false;
        var sReturn = '';
        var AttachReceipts;
        var NotesRequired;
        var DxError = false;
        var ReportType;
        $scope.FormatToAddress = '';
        $scope.ShowReportDiv = true;
        $('#btnClose').hide();
        localStorageService.add("cancelClicked", "N");
        $scope.ShowCancelButton = false;
        $scope.cancelEmail = function () {
            $scope.showMailPanel = false;
        }
        $scope.showMail = function () {
            $scope.showMailPanel = true;
            SetFocus('ToMail', 1000, 1);
        }

        var params = commonLssService.getPopupParameters();
        if (params != undefined) {
            InvoiceId = params.InvoiceId;
            ReportType = params.ReportType;
            NotesRequired = params.NotesRequired;
            $scope.showReadOnly = params.passMode;
        }
        $scope.InvoiceId = InvoiceId;

        $scope.emailObject = {
            Labels: {
                SendButton: "Email",
                PrintButton: "Print",
                To: "To",
                CC: "Cc",
                BCC: "Bcc",
                Subject: "Subject",
                TextEntryArea: "Email text entry area",
                IncludeReceipts: "Include Receipts"
            },
            Flags: {
                ShowPrintButton: true,
                IsReceiptsExists: false,
                MailSend: false,
                DirAddrs: true
            },
            MailTo: profileData.UserEmail,
            MailCC: "",
            MailBCC: "",
            Subject: "",
            MailNotes: "",
            InvoiceId: InvoiceId
        }
        // Include Receipt check box should show only for Recap letter & Recon Recap letter. 
        //And Include Checkbox should be checked only if invoice attached with expense receipt
        localStorageService.add("EmailStatus", null);  //update after sending email
        if (ReportType == "RECAP") {
            $scope.ShowCancelButton = true;
        }
        if (ReportType == "RECAP" || ReportType == "RECONRECAP") {


            var IsDocumentAttached = CheckExpenseReceiptAttached(InvoiceId);
            if (IsDocumentAttached == 'Y') {
                $scope.emailObject.Flags.IsReceiptsExists = true;
                $scope.emailObject.Flags.ShowIncludeReceipts = true;
            }
            else {
                $scope.emailObject.Flags.IsReceiptsExists = false;
                $scope.emailObject.Flags.ShowIncludeReceipts = false;
            }
        }


        if (ReportType === "FIN" || ReportType === "RECAP") {
            var NotesType = "Notes_Finalization";

            //Get Invoice Recap Letter
            $.ajax({
                url: LoadInvoiceRecapLetterAPI,
                data: {
                    envId: profileData.EnvId,
                    InvoiceId: InvoiceId,
                    FromName: profileData.FirstName,
                    Phone: "",
                    EmailPath: invoiceReportEmailUrl,
                    EmployeeId: profileData.EmployeeId,
                    Notes: NotesType
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    sReturn = result;
                },
                error: function (result) {
                    //debugger
                }
            });
        }
        else if (ReportType === "NL") {
            $.ajax({
                url: getNotificationLetterReportDataAPI,
                data: {
                    envId: profileData.EnvId,
                    invoiceId: InvoiceId,
                    employeeId: profileData.EmployeeId,
                    fromName: profileData.FirstName + ' ' + profileData.LastName,
                    sendEmailInd: "Y"
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    sReturn = result;
                    if (sReturn === '') {
                        bootbox.dialog({
                            message: "Default notification letter format is not available. Please insert default notification format at Administration>>Letter Formatting>>Notification Letter Format.",
                            title: "Legal Solutions Suite",
                            buttons: {
                                Ok: {
                                    label: "OK",
                                    callback: function () {
                                        var dialogWindow = $('#dialog').data("kendoWindow");
                                        if (typeof (dialogWindow) != 'undefined' && dialogWindow)
                                            dialogWindow.close();
                                    }
                                }
                            }
                        });
                    }

                }
            });

        }
        else if (ReportType == "RECONRECAP") {
            var NotesType = "";
            if (NotesRequired == "Y")
                NotesType = "InternalNotes";
            else
                NotesType = "";

            $.ajax({
                url: BuildInvoiceRecapLetterRcoAPI,
                data: {
                    iEnvId: profileData.EnvId,
                    invoiceId: InvoiceId,
                    firstname: profileData.FirstName,
                    lastname: profileData.LastName,
                    phoneno: "",
                    phase: "IRE",  //only for Reconsideration page so by default phase is IRE
                    notes: NotesType,
                    versionno: -1,
                    Url: invoiceReportEmailUrl,
                    EmployeeId: profileData.EmployeeId,
                    Letterheading: ""
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    sReturn = result;
                }
            });
        }

        if (ReportType === "FIN" || ReportType === "RECAP" || ReportType == "RECONRECAP") {
            var sPhaseVal = "";
            if (ReportType === "FIN" || ReportType === "RECAP") {
                sPhaseVal = "FIN";
            }
            else if (ReportType == "RECONRECAP") {
                sPhaseVal = "IRE";
            }

            //Get Invoice Recap/Recon Email Text Area
            $.ajax({
                url: getInvRecapReconTextArea,
                data: {
                    envId: profileData.EnvId,
                    sPhase: sPhaseVal,
                    invoiceId: InvoiceId,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    $scope.emailObject.MailNotes = result;
                }
            });
        }
        $scope.emailObject.Flags.MailSend = true;
        var returnArray = sReturn.split("|");
        AssignReportContent(returnArray, $scope.Labels.EmailSubject);



        $scope.PrintReport = function () {
            var divContents = $("#ReportContentDiv").html();
            var printWindow = window.open('', '', 'height=1000,width=800');
            printWindow.document.write('<html><head><title>DIV Contents</title>');
            printWindow.document.write('</head><body><div style=\"\overflow:scroll;\">');
            printWindow.document.write(divContents);
            printWindow.document.write('</div></body></html>');
            printWindow.document.close();
            printWindow.print();
        };

        function CheckExpenseReceiptAttached(invoiceId) {
            var IsDocumentAttached;
            //Check Expense Receipt attached for invoice
            $.ajax({
                url: CheckforReceiptAttachedAPI,
                data: {
                    envId: profileData.EnvId,
                    InvoiceId: invoiceId,
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    IsDocumentAttached = result;

                },
                fail: function (result) {

                }

            });
            //// End Check Expense Receipt attached for invoice
            return IsDocumentAttached;
        };

        $scope.CancelReport = function () {
            var dialogWindow = $('#dialog').data("kendoWindow");
            if (typeof (dialogWindow) != 'undefined' && dialogWindow) {
                localStorageService.add("cancelClicked", "Y");
                dialogWindow.close();
            }
        };

        var BCCAddr = "";
        $scope.SendEmailMatterSummaryReport = function () {
            if (true == true) {
                var dialogWindow = $('#dialog').data("kendoWindow");
                var approvalStatus = localStorageService.get("approvalStatus");
                localStorageService.remove("approvalStatus");
                if (approvalStatus) {
                    bootbox.dialog({
                        closeButton: false,
                        message: approvalStatus.ApprovalMessage,
                        //title: $scope.Labels.TitleMSg,
                        title: approvalStatus.TitleMessage,
                        buttons: {
                            Rerun: {
                                label: "Rerun",
                                callback: function () {
                                    localStorageService.add("EmailStatus", "Rerun");
                                    dialogWindow.close();
                                }
                            },
                            Ok: {
                                label: "Ok",
                                callback: function () {
                                    dialogWindow.close();
                                }
                            }
                        }
                    });
                } else {
                    if ($scope.emailObject.Flags.MailSend == true) {
                        $scope.emailObject.Flags.MailSend = false;

                        if (ReportType === "NL") {
                            ToAddr = ToAddr + ';' + $scope.FormatToAddress;
                        }
                        var subject = $scope.emailObject.Subject;
                        var ToAddr = $("#divmailinfoDir").find("#toMailDir")[0].value; //$scope.emailObject.MailTo;
                        var CCAddr = $("#divmailinfoDir").find("#ccMailDir")[0].value; //$scope.emailObject.MailCC;
                        BCCAddr = $("#divmailinfoDir").find("#bccMailDir")[0].value; //$scope.emailObject.MailBCC;
                        var addinfo = $scope.emailObject.MailNotes;


                        var IsReceiptAttached;
                        var docTypeCode = "RP";
                        var PdfIndicator;


                        var EmailText = $scope.emailObject.MailNotes;//LSS-11958

                        AttachReceipts = $scope.emailObject.Flags.IsReceiptsExists;

                        if (typeof EmailText === 'undefined') {
                            EmailText = "";
                        }
                        if (AttachReceipts == true)
                            IsReceiptAttached = "Y";
                        else
                            IsReceiptAttached = "N";

                        kendo.ui.progress($("#DivReport"), true);

                        setTimeout(function () {

                            //GET PDF INDICATOR
                            $.ajax({
                                url: PdfIndicatorAPI,
                                data: {
                                    envId: profileData.EnvId,
                                    InvoiceId: InvoiceId,
                                },
                                dataType: "json",
                                async: false,
                                success: function (result) {
                                    PdfIndicator = result;
                                }
                            });

                            if (ReportType === "FIN" || ReportType === "RECAP" || ReportType == "RECONRECAP") {
                                $.ajax({
                                    url: checkInvoicePushForClientAPI,
                                    data: {
                                        envId: profileData.EnvId,
                                        invoiceId: InvoiceId,
                                    },
                                    dataType: "json",
                                    async: false,
                                    success: function (result) {
                                        var aReturn = result;
                                        if (aReturn.indexOf("#") != -1) {
                                            kendo.ui.progress($("#DivReport"), false);
                                            DxError = true;
                                            var len = aReturn.length;
                                            var count = 0;
                                            var i;
                                            for (i = 0; i < len; i++) {
                                                if (aReturn.substr(i, 1) == '#') {
                                                    count++;
                                                }
                                            }
                                            var tasbErrors = new Array();
                                            tasbErrors = aReturn.split('#');
                                            var msgDXError = "Invoice Information could not be transferred.";
                                            for (i = 1; i <= count; i++) {
                                                msgDXError = msgDXError + "<br/><br/>" + "\u2022" + "  " + tasbErrors[i];
                                            }
                                            msgDXError = msgDXError + "<br/>" + "  Invoice is not approved";
                                            bootbox.dialog({
                                                message: msgDXError,
                                                title: "Warning",
                                                buttons: {
                                                    Yes: {
                                                        label: "Continue",
                                                        callback: function () {
                                                            var dialogWindow = $('#dialog').data("kendoWindow");
                                                            if (typeof (dialogWindow) != 'undefined' && dialogWindow)
                                                                dialogWindow.close();
                                                        }
                                                    }
                                                }
                                            });
                                            //showLssNotification("Invoice Information", msgDXError, 'warning');
                                        }
                                    },
                                    error: function (result) {
                                        $scope.ReportFindError();
                                    }
                                });

                            }
                            if (!DxError) {
                                ///Get Attachement Email File 
                                if (ReportType === "FIN" || ReportType === "RECAP") {
                                    $.ajax({
                                        url: GetRecapFileLocationAPI,
                                        data: {
                                            EnvId: profileData.EnvId,
                                            InvoiceId: InvoiceId,
                                            EmailPath: invoiceReportEmailUrl,
                                            FromName: profileData.FirstName,
                                            ContentType: PdfIndicator,
                                            EmployeeId: profileData.EmployeeId,
                                            addinfo: addinfo
                                        },
                                        dataType: "json",
                                        async: false,
                                        success: function (result) {
                                            ReportAttachment = result;
                                        },
                                        error: function (result) {
                                            $scope.ReportFindError();
                                        }
                                    });
                                }
                                else if (ReportType === "NL") {
                                    var AdditionalNLInfo = $("#txtAddnInfo").val();
                                    $.ajax({
                                        url: GetNotificationFileLocationAPI,
                                        data: {
                                            EnvId: profileData.EnvId,
                                            InvoiceId: InvoiceId,
                                            EmailPath: invoiceReportEmailUrl,
                                            FromName: profileData.FirstName + ' ' + profileData.LastName,
                                            ContentType: PdfIndicator,
                                            EmployeeId: profileData.EmployeeId,
                                            addinfo: AdditionalNLInfo
                                        },
                                        dataType: "json",
                                        async: false,
                                        success: function (result) {
                                            ReportAttachment = result;
                                        },
                                        error: function (result) {
                                            $scope.ReportFindError();
                                        }
                                    });
                                }
                                if (ReportAttachment == "") {
                                    $scope.ReportFindError();
                                }

                                ///
                                var d = new Date();
                                var strDate = d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate();
                                var Documnetname = ReportAttachment
                                var DocumnetType = ReportType;

                                if (localStorageService.get("InvoiceStatus") != null)
                                    Documnetname = localStorageService.get("InvoiceStatus");
                                if (localStorageService.get("InvoiceType") != null)
                                    DocumnetType = localStorageService.get("InvoiceType");
                                var authoredVal = profileData.EmployeeId;
                                if (ReportType === "FIN" || ReportType === "RECAP") {
                                    DocumnetType = 'RP';
                                    Documnetname = "Invoice Recap Letter - Invoice: " + InvoiceId.toString();
                                    authoredVal = "System!";
                                }
                                else if (ReportType == 'RECONRECAP') {
                                    DocumnetType = 'RN';
                                    Documnetname = "Recon Recap Letter - Invoice: " + InvoiceId.toString();
                                    authoredVal = "System!";
                                }
                                else if (ReportType === "NL") {
                                    DocumnetType = 'NL';
                                    Documnetname = "Notification Letter - Invoice: " + InvoiceId.toString();
                                    authoredVal = "System!";
                                }

                                var sendemail = $.ajax({
                                    url: SendmailForMatterSummaryDocumentReportAPI, type: 'POST',
                                    contentType: 'application/json; charset=utf-8',
                                    data: JSON.stringify({
                                        ToAddress: ToAddr,
                                        FromAddress: localStorageService.get("userProfileData").UserEmail,
                                        CCAddress: CCAddr,
                                        BCCAddress: BCCAddr,
                                        Subject: subject,
                                        EmailBody: EmailText,
                                        FileAttachment: ReportAttachment.replace("_LaEmail/", "_LaEmail\\"),
                                        Environment: localStorageService.get("userProfileData").EnvId,
                                        FromUser: localStorageService.get("userProfileData").FirstName + ' ' + localStorageService.get("userProfileData").LastName,
                                        DocumentType: DocumnetType,
                                        DocumentText: ReportType,
                                        DocumentName: Documnetname,
                                        DocumentFileName: ReportAttachment.replace("_LaEmail/", "_LaEmail\\"),
                                        DocumentDescription: ReportType,
                                        Keyword: ReportType,
                                        MatterId: localStorageService.get("SelectedMatterId"),
                                        EmployeeId: profileData.EmployeeId,
                                        DateCreated: strDate,
                                        AuthoredBy: authoredVal,
                                        InvoiceId: InvoiceId,
                                        ContentType: PdfIndicator,
                                        AttchedReceipt: $('#IncludeReceipts').is(':checked') == false ? "N" : IsReceiptAttached,//LSS-12508 after uncheck in recap letter receipt should not get attach in mail.
                                        LetterType: DocumnetType
                                    }),
                                    dataType: "json",
                                    async: false,
                                    success: function (result) {
                                        localStorageService.add("EmailStatus", "Sent");
                                        if (ReportType === "FIN") {
                                            $.ajax({
                                                url: UpdateInvoiceFinAPI,
                                                data: {
                                                    envId: profileData.EnvId,
                                                    InvoiceId: InvoiceId,
                                                    EmployeeId: profileData.EmployeeId
                                                },
                                                dataType: "json",
                                                async: false,
                                                success: function (result) {
                                                    sReturn = result;
                                                    kendo.ui.progress($("#DivReport"), false);
                                                    bootbox.dialog({
                                                        message: 'Report sent Successfully',
                                                        title: $scope.Labels.LegalSolutionsSuite,
                                                        buttons: {
                                                            Ok: {
                                                                label: "OK",
                                                                callback: function () {
                                                                    if (dialogWindow) {
                                                                        dialogWindow.close();
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    });
                                                    //return;
                                                }
                                            });

                                        }
                                        kendo.ui.progress($("#DivReport"), false);
                                        if (dialogWindow) {
                                            dialogWindow.close();
                                            // $scope.emailButtondisabled = false;
                                            // $('#sendEmail').bind('click');
                                        }
                                    },
                                    error: function (result) {
                                        $scope.ReportFindError();
                                    }
                                });

                            }
                        });

                    }
                    else
                        $scope.emailObject.Flags.MailSend = true;
                }
            }
        };



        $scope.ReportFindError = function () {
            kendo.ui.progress($("#DivReport"), false);
            $scope.emailObject.Flags.MailSend = true;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            return;
        };

        function AssignReportContent(returnArray, EmailSubjectPrefix) {
            //var scope = angular.element(document.getElementById("InvoiceLetterForCompletionDiv")).scope();
            var ReportContent;
            var ReportFinal;
            if (ReportType === "FIN" || ReportType === "RECAP") {
                if (returnArray[0] != "OK")
                    aLetterError = returnArray;
                else {
                    ReportContent = returnArray[1];
                    ReportFinal = ReportContent;//.replace("'><nobr>", ";padding-left:85%;'><nobr>");
                    $("#ReportContentDiv").html(ReportFinal);
                    $scope.emailObject.MailTo = returnArray[2];
                    $scope.emailObject.MailCC = returnArray[3];
                    $scope.emailObject.Subject = returnArray[4];
                    ReportAttachment = returnArray[3];
                }

            }
            else if (ReportType === "NL" && !(returnArray.length === 1 && returnArray[0] === '')) {
                ReportContent = returnArray[0];
                ReportFinal = ReportContent.replace("'><nobr>", ";padding-left:85%;'><nobr>");
                $("#ReportContentDiv").html(ReportFinal);
                $scope.emailObject.MailTo = returnArray[1];
                $scope.emailObject.MailCC = returnArray[3];
                $scope.emailObject.Subject = returnArray[4];
                $scope.emailObject.MailNotes = returnArray[5];
                ReportAttachment = returnArray[2];
                if (returnArray[1].indexOf(returnArray[6]) < 0) {
                    //scope.FormatToAddress = returnArray[6];
                    $scope.emailObject.MailTo = returnArray[6];
                }
            }
            else if (ReportType === "RECONRECAP") {
                if (returnArray[0] != "OK")
                    aLetterError = returnArray;
                else {
                    ReportContent = returnArray[1];
                    ReportFinal = ReportContent.replace("'><nobr>", ";padding-left:85%;'><nobr>");
                    $("#ReportContentDiv").html(ReportFinal);
                    $scope.emailObject.MailTo = returnArray[2];
                    $scope.emailObject.MailCC = returnArray[4];
                    if (returnArray[5].slice(0, 1) === '*')
                        $scope.emailObject.Subject =  returnArray[5];
                    else
                        $scope.emailObject.Subject = "RECONSIDERATION RESPONSE:" + " " + returnArray[5];
                    ReportAttachment = returnArray[3];
                }
            }

        }


    // }); // LSS-9565 [ENDS: commented this line]



}]);


