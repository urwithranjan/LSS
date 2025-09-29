lssMvcApp.controllerProvider.register("ReconsiderationRecapCtrl", ['$scope', '$controller', '$timeout', '$filter', 'commonLssService', '$sce', function ($scope, $controller, $timeout, $filter, commonLssService, $sce) {
    updateTokens();

    commonLssService.setTitle("Reconsideration Recap");
    
    $scope.Labels = commonLssService.getCurrentLabels();
    
    $scope.MailTo = profileData.UserEmail;
    $scope.MailCC = "";
    $scope.MailBCC = "";

    var InvoiceId = 0;

    if (typeof (localStorageService.get("invoiceResult")) == 'undefined' || localStorageService.get("invoiceResult") == null) {
        InvoiceId = localStorageService.get("selectedinvoices");
    }
    else {
        $scope.invoiceId = localStorageService.get("invoiceResult");
        localStorageService.remove("invoiceResult");

    }

    var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
    $scope.DisplayPrevRecapRptInTab = systemParentCoOptions[0].DisplayPrevRecapRptInTab;

    //if ($scope.DisplayPrevRecapRptInTab == 'Y') {
    //    newWindow = window.open("", "_blank");
    //    if (newWindow != null) {
    //        var title = document.createElement('title');
    //        title.appendChild(document.createTextNode('Reconsideration Recap Report, Invoice No: ' + InvoiceId + ''));
    //        newWindow.document.head.appendChild(title);
    //    }
    //}

    $scope.emailObject = {
        Labels: {
            SendButton: 'Send',
            To: $scope.Labels.To,
            CC: $scope.Labels.Cc,
            BCC: $scope.Labels.lblmailBCC,
            Subject: $scope.Labels.Subject,
            TextEntryArea: $scope.Labels.EmailTextEntryArea,
        },
        Flags: {
            ShowPrintButton: true,
            IsReceiptsExists: false,
            MailSend: true,
            DirAddrs: true
        },
        MailTo: "",
        MailCC: "",
        MailBCC: "",
        Subject: "",
        MailNotes: "",
        InvoiceId: InvoiceId
    }


    $scope.reportDataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: {
                url: PreliminaryInvoiceReconLetterRCOAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    invoiceId: InvoiceId,                    
                    FromName: profileData.FirstName + ' ' + profileData.LastName,
                    Phone: "",
                    sCalledBy: "",
                    Notes: localStorageService.get("ReconsiderationLetterEmailWithNotes") == "true" ? "InternalNotes" : "",
                    EmailPath: invoiceReportEmailUrl
                }

            }
        },
        autoSync: true,
        requestEnd: function (e) {
            $scope.ReportData = e.response;
            if (angular.isDefined($scope.ReportData) && $scope.ReportData != '') {
                var returnArray = $scope.ReportData.split("|");
                AssignReportContent(returnArray);
            } else {
                bootbox.alert({
                    message: $scope.Labels.NoFRsMessage,
                    title: "Information"
                });
            }
            localStorageService.add("ReconsiderationLetterEmailWithNotes", false);

            $scope.EmailBodyContent = document.getElementById("ReportContent").innerHTML;
            //loadPdfReport($('#ReportContent')[0].innerHTML, '#pdfContainer');
            //commonLssService.DownloadReport($('#ReportContent')[0].innerHTML);
        }
    });

    //$('#ReportContent').hide();
    kendo.ui.progress($(document.body), true);
    $scope.reportDataSource.read();

    function AssignReportContent(returnArray) {
        if (returnArray[0] != "OK")
            aLetterError = returnArray;
        else {
            if (returnArray.length > 1) {
                //console.log(returnArray[1]);
                // $("#ReportContent").html($sce.trustAsHtml(returnArray[1]));               
                $("#ReportContent").html(returnArray[1]);
                if (returnArray.length >= 3) {
                    $scope.emailObject.MailTo = returnArray[2];
                }
                if (returnArray.length >= 5) {
                    $scope.emailObject.MailCC = returnArray[4];
                }
                if (returnArray.length >= 6 && returnArray[5] != null && returnArray[5].length > 0) {
                    $scope.emailObject.Subject = returnArray[5];
                } else if (returnArray.length >= 7) {
                    $scope.emailObject.Subject = $scope.Labels.EmailSubject + returnArray[6];
                }
                $scope.emailObject.directiveFunction(); //Call Directive function to initialize CC BCC Box.
                if ($scope.$root != null && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    $scope.$apply();
                }
                kendo.ui.progress($(document.body), false);

                if ($scope.DisplayPrevRecapRptInTab == "Y") {
                    $scope.print(true);
                }

            } 
        }
    }

    kendo.ui.progress($(document.body), true);

    $scope.showMail = function () {
        $scope.showMailPanel = true;
        SetFocus('mailTo', 1000, 1);
    }

    $scope.sendEmail = function () {

        //var mailNotes = $("#mailNotes")[0].value;
        //var ReportHeader = $("#divemailsinfo")[0];
        //var mailFrom = $("#divemailsinfo").find("#fromMail")[0];
        //var mailTo = $("#divemailsinfo").find("#mailTo")[0];
        //var mailCC = $("#divemailsinfo").find("#mailCC")[0];
        //var mailBCC = $("#divemailsinfo").find("#mailBCC")[0];
        //var mailSubject = $("#divemailsinfo").find("#subject")[0];
        //mailFrom.val = profileData.UserEmail;

        //var validator = commonLssService.EmailValidation(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);

        if (true) {
            var body = $scope.EmailBodyContent;
            body = body.trim().replace(/>\s+</g, '><');

            $timeout(function () {
                var dataJSON = {
                    envId: profileData.EnvId,
                    invoiceId: $scope.invoiceIds.split(',')[0],
                    mailTo: $scope.emailObject.MailTo,
                    mailFrom: profileData.UserEmail,
                    mailCC: $scope.emailObject.MailCC,
                    mailBCC: $scope.emailObject.MailBCC,
                    mailSubject: $scope.emailObject.Subject,
                    mailNotes: $scope.emailObject.MailNotes,
                    mailBodyMsg: body,
                    mailFromUser: profileData.FirstName + " " + profileData.LastName
                };

                $.ajax({
                    type: 'POST',
                    url: SendPreliminaryReportAPI,
                    data: JSON.stringify(dataJSON),
                    contentType: 'application/json; charset=utf-8',
                    dataType: 'json',
                    async: false,
                    success: function (result) {
                        //Will close dialog box
                        $scope.txt = GetScreenLocalizationLabels("CommonRptMessage");
                        //bootbox.alert({
                        //    message: $scope.Labels.EmailConfirmation,
                        //    title: "Information"
                        //});
                        showLssNotification('', $scope.Labels.EmailConfirmation, 'success');
                        $(".vwpanel").find(".vwpanel-close").trigger("click");
                    },
                    error: function (result) {
                        showLssNotification('', 'Unable to send Email.', 'Error');
                        //alert("Unable to send Email.");
                    }
                });
            });
        }
    };

    $scope.print = function (NoPrintDialog) {
        var printContents = document.getElementById("ReportContent").innerHTML;
        var title = 'Preview Recon Recap: Invoice No: ' + InvoiceId + '';
        var printWindow = window.open('InvoiceReportBody', '_blank');
        printWindow.document.open();
        printWindow.document.write('<html><head><title>' + title + '</title></head><body>');
        printWindow.document.write('<style>@media print {.no-print { display: none !important;}}</style><div><button onclick="window.print();" class="no-print">Print</button></div>' + printContents + '</body></html>');
        if (NoPrintDialog == undefined) {
            printWindow.print();
            printWindow.document.close();
        }
    }

    $scope.cancelEmail = function () {
        $scope.showMailPanel = false;
    };

    //var searchDirScope = $scope.$new();
    //var searchDirController = $controller('SearchDirCtrl', {
    //    $scope: searchDirScope
    //});

    //$scope.SearchDirectory = function (event, boundEmail) {
    //    event.preventDefault();
    //    $scope.boundEmail = boundEmail;
    //    $scope.directoryWindow.unbind("activate");
    //    $scope.directoryWindow.refresh({
    //        url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
    //    });

    //    $scope.directoryWindow.title($scope.Labels.DirectorySearchScreenTitle);
    //    $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);

    //    $scope.directoryWindow.open().center();
    //}

    //$scope.OpenDirectorySearch = function () {
    //    searchDirScope.OpenEmail(InvoiceId);
    //}

    //searchDirScope.$on('employee-assigned', function (event, returnObj) {
    //    let currentValue = $('#' + $scope.boundEmail).val();
    //    if (typeof currentValue === 'undefined') {
    //        currentValue = '';
    //    }
    //    if (currentValue.length > 0 && currentValue.substr(currentValue.length - 1, 1) != ',' && currentValue.substr(currentValue.length - 1, 1) != ';') {
    //        currentValue += ';';
    //    }
    //    $('#' + $scope.boundEmail).val(currentValue + returnObj.assignedEmails);
    //    $scope.directoryWindow.close();
    //});
    //$scope.showMailPanel = true;

    function resizeFixed() {
        var windowHeight = $(window).height();
        var reportHeaderHeight = $("#divmailinfoDir").outerHeight();
        $("#PdfParentContainer").height(windowHeight - 107 - 120);
    }

    $("body").addClass("body-noscroll");

    $(".vwpanel").find(".vwpanel-close").on("click", function () {
        $("body").removeClass("body-noscroll");
        $(window).off('resize');
    });

    //LSS-6168 - Remove body-noscroll class from body, when location change starts
    $scope.$on('$locationChangeStart', function (event, next, current) {
        $("body").removeClass("body-noscroll");
        $(window).off('resize');
    });

    resizeFixed();
    $(window).resize(resizeFixed);

}]);