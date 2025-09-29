lssMvcApp.controllerProvider.register("PaneLineItemNotesCtrl", ['$scope', '$sce', '$timeout', '$http', '$controller', 'commonLssService', '$filter', function ($scope, $sce, $timeout, $http, $controller, commonLssService, $filter) {
    updateTokens();

    commonLssService.setTitle("Panel Line Item Notes");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmPaneLineItemNotes) != 'undefined')
            confirmLeavePage(event, $scope.frmPaneLineItemNotes.$dirty, commonLssService.getTarget())
    });
    kendo.ui.progress($("#PaneLineItemNotesDiv"), true);
    //$scope.Labels = GetScreenLocalizationLabels("PanelLineItemsNotes");
    $scope.Labels = commonLssService.getCurrentLabels();
    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.
    //var url = window.location.hash;
    //var Querystring = url.substring(url.lastIndexOf('/') + 1);
   // var params= commonLssService.setPopupParameters(params);
    var params = commonLssService.getPopupParameters();
    $scope.CommentType = params.CommentType;
    var params = commonLssService.getPopupParameters();
   // $scope.CommentType = params.CommentType;
    $scope.ReconsiderationAppealNoteText = $scope.Labels.ReconsiderationAppealNote;
    $scope.CodingNoteText = $scope.Labels.CodingNote;
    $scope.ExternalNoteText = $scope.Labels.ExternalNote;
    if (params != undefined) {
        $scope.InvoiceId = params.InvoiceId;
        $scope.ListSeq = params.ListSeq;
        $scope.BlockSeq = params.BlockSeq;
        $scope.InvoiceComponent = params.InvoiceComponent;
        $scope.IsResponseCommentExists = params.IsResponseCommentExists;
        $scope.IsNotificationCommentExists = params.IsNotificationCommentExists;
        $scope.IsCCFRExists = params.IsCCFRExists;
        $scope.LICurrent = params.LICurrent;
    }
    //$scope.LineItemId = "Line Item Id: " + Querystring.split(",")[0] + "." + Querystring.split(",")[1] + "." + Querystring.split(",")[2];
    $scope.LineItemId = $scope.Labels.lblLineItemId + " " + params.InvoiceId + "." + params.ListSeq + "." + params.BlockSeq;
    $scope.IsResubmitInvoiceCommentExists = "N";
    $scope.IsReadOnly = true;
    // initializing 
    //paramters
    var ReconNote = "rc";
    var InternalReconNotes = "irn";
    var Notes;
    var xFinializedMileStones = "#FIN#IRE#RCO#";
    $scope.selectedinvoiceswithMatter = localStorageService.get("selectedinvoiceswithMatter");
    $scope.CheckForPendingLock = function (data) {
        var checkedOutBy = data.CheckedOutBy;
        var _employeeId = localStorageService.get("userProfileData").EmployeeId;
        var milestone = data.CurrentMileStone;
        if (isThisInvoiceBeingWorked(data.InvoiceId) == true)
            return (false);
        if (isThisAFinalizedMilestone(milestone) == true)
            return (false);
        if ((checkedOutBy != "0") && (_employeeId != checkedOutBy))
            return (true);
        if (((checkedOutBy == "0") || (_employeeId == checkedOutBy)) && (milestone != "BEG"))
            return (true);
        return (false);
    }

    function isThisInvoiceBeingWorked(xInvoiceId) {
        var arr = $scope.selectedinvoiceswithMatter.filter(x => x.Invoiceid == xInvoiceId);
        return (arr.length > 0);
    }

    function isThisAFinalizedMilestone(aMileStone) { return ((new RegExp(aMileStone)).test(xFinializedMileStones)); }

    $scope.ParentCompanyName = "";
    $.ajax({
        url: getParentCompanyOptions,
        data: {
            envId: localStorageService.get("userProfileData").EnvId,
        },
        dataType: "json",
        async: false,
        success: function (result) {
            $scope.ParentCompanyName = result[0].PARENT_COMPANY_NAME;
        },
        error: function (result) {
        }
    });

    $scope.DisableNotesCompletely = false;
    if ($scope.InvoiceComponent != 'IRE' && ($scope.LICurrent.CurrentMileStone === 'FIN' || $scope.LICurrent.CurrentMileStone === 'RCO' || $scope.LICurrent.CurrentMileStone === 'IRE')) {
        $scope.DisableNotesCompletely = true;
    } else if ($scope.CheckForPendingLock($scope.LICurrent)) {
        $scope.DisableNotesCompletely = true;
    }
    //GetNotes
    if ($scope.InvoiceComponent == "RCO" || $scope.InvoiceComponent == "IRE") {
        $scope.ReconsiderationNotes = "";
        $scope.ReconsiderationNotesOriginal = localStorageService.get("LineItemReconNotes") == null ? "" : localStorageService.get("LineItemReconNotes");
        $('#secondColumn').show();
        $.ajax({
            url: GetNotesRcoAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                InvoiceId: $scope.InvoiceId,
                listseq: $scope.ListSeq,
                BlockSeq: $scope.BlockSeq
            },
            dataType: "json",
            async: false,
            success: function (result) {
                var rVal = result.split("||")[4];
                $scope.PreReconsiderationNotes = rVal == "None" ? "" : rVal.split('^').join('\n');
                Notes = result;
            },
            error: function (result) {
            }
        });
        //$scope.PreReconsiderationNotes = localStorageService.get("LineItemReconNotes") == null ? "" : localStorageService.get("LineItemReconNotes").replace(/,/g, "\n");
        if ($scope.PreReconsiderationNotes == "") {
            $scope.LableReconsiderationNote = true;
        }
        else {
            $scope.LableReconsiderationNote = false;
        }
        var rcNotes = localStorageService.get("LineItemReconNotes") == null ? "" : localStorageService.get("LineItemReconNotes");
        if (rcNotes.indexOf(': ') != -1)
            $scope.ReconsiderationNotes = rcNotes.substring(rcNotes.indexOf(': ') + 2, rcNotes.length);
        else
            $scope.ReconsiderationNotes = rcNotes;
        $('#firstColumn').addClass('col-xs-12 col-sm-6 col-md-6');
        $('#secondColumn').addClass('col-xs-12 col-sm-6 col-md-6');
        $scope.spnLength = 'spanLen250';
        $scope.InternalReconNotes = localStorageService.get("LineItemInternalReconNotes") == null ? "" : localStorageService.get("LineItemInternalReconNotes");
        $scope.InternalReconNotesOrignial = localStorageService.get("LineItemInternalReconNotes") == null ? "" : localStorageService.get("LineItemInternalReconNotes");
    }
    else {
        $('#firstColumn').addClass('col-xs-12');
        $scope.spnLength = 'spanLen720';
        $('#secondColumn').hide();
        $.ajax({
            url: GetNotesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                InvoiceId: $scope.InvoiceId,
                listseq: $scope.ListSeq,
                BlockSeq: $scope.BlockSeq
            },
            dataType: "json",
            async: false,
            success: function (result) {
                Notes = result;
            }
        });
    }
    //Assgin value to textbox
    var NotesValues
    if (Notes.length > 0) {
        NotesValues = Notes.split("||");
        $scope.CodingNotes = NotesValues[1] == "None" ? "" : NotesValues[1];
        $scope.CodingNotesOriginal = NotesValues[1] == "None" ? "" : NotesValues[1];
        $scope.ExternalNotes = NotesValues[2] == "None" ? "" : NotesValues[2];
        $scope.ExternalNotesOriginal = NotesValues[2] == "None" ? "" : NotesValues[2];
        $scope.ReconsiderationAppealNotes = NotesValues[3] == "None" ? "" : NotesValues[3];
        $scope.ReconsiderationAppealNotes = $scope.ReconsiderationAppealNotes.replace(";", ",");
        $scope.ReconsiderationAppealNotesOriginal = NotesValues[3] == "None" ? "" : NotesValues[3];
        $scope.IntakeNotes = NotesValues[0];
        $scope.IntakeNotesOriginal = $scope.Labels.IntakNotesMsg;

        if (typeof $scope.$root != 'undefined' && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }

    if ($scope.IsResponseCommentExists === "Y") {
        $.ajax({
            url: GetResponseLetterCommentAPI,
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                InvoiceId: $scope.InvoiceId,
                ListSeqId: $scope.ListSeq,
                BlockSeqId: $scope.BlockSeq
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.NotificationResponseNotes = result;
            }
        });
    }

    if ($scope.IsNotificationCommentExists === "Y" || $scope.IsCCFRExists == "FR") {
        $.ajax({
            url: GetNotificationLetterCommentAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                InvoiceId: $scope.InvoiceId,
                lineitemSeq: $scope.ListSeq,
                BlockSeq: $scope.BlockSeq
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.NotificationCommentsNotes = result;
                $scope.NotificationCommentsNotesOriginal = result;
            },
            error: function (result) {
            }
        });

    }

    if ($scope.IsCCFRExists != "FR") {
        $("#selectnotes").hide();
    }

    // Resubmit comments
    $.ajax({
        url: GetRefusalCommentAPI,
        data: {
            EnvId: localStorageService.get("userProfileData").EnvId,
            InvoiceId: $scope.InvoiceId
        },
        dataType: "json",
        async: false,
        success: function (result) {
            if (result !== null) {
                $scope.IsResubmitInvoiceCommentExists = "Y";
                $scope.ResubmitNotes = result;
            }

        },
        error: function (result) {
        }
    });

    doHousekeeping();
    function doHotKeyAction(e) {
        if (e.altKey && e.keyCode !== ALT) {
            e.preventDefault();
            if (e.keyCode === ALT_S)
                $scope.UpdateNotes();
        }
    }
    $('#PaneLineItemNotesDiv').unbind("keydown");
    $('#PaneLineItemNotesDiv').keydown(doHotKeyAction);

    $scope.UpdateNotes = function () {
        var noteAction = "I";
        if (($scope.CodingNotes.length == 0) && ($scope.CodingNotes.length != 0))
            noteAction = "D";

        if ($scope.InvoiceComponent == "RCO" || $scope.InvoiceComponent == "IRE") {
            if ($scope.ReconsiderationNotesOriginal == $scope.ReconsiderationNotes && $scope.InternalReconNotesOrignial == $scope.InternalReconNotes && $scope.ReconsiderationAppealNotesOriginal == $scope.ReconsiderationAppealNotes) {
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.NoChangeMsg);
                return
            }
        }
        else {
            if ($scope.CodingNotesOriginal == $scope.CodingNotes && $scope.ExternalNotesOriginal == $scope.ExternalNotes && $scope.NotificationCommentsNotesOriginal == $scope.NotificationCommentsNotes) {
                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.NoChangeMsg);
                return
            }
        }
        var ReconNoteCur = (typeof $scope.ReconsiderationNotes == "undefined") ? "" : $scope.ReconsiderationNotes.replace(/\n/g, ' ');
        var ReconNotePre = (typeof $scope.PreReconsiderationNotes == "undefined") ? "" : $scope.PreReconsiderationNotes;
        var today = new Date();
        today = today.toLocaleString().slice(0, 10);
        today = today.replace(',', '').replace(' ', '');
        //ReconNote = ((ReconNotePre != "") ? ReconNotePre + "," : "") + today + ": " + ReconNoteCur;
        if (ReconNoteCur == "")
            ReconNote = "";
        else
            ReconNote = today + ": " + ReconNoteCur;

        $.ajax({
            url: updateInvoiceNotesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                InvoiceId: $scope.InvoiceId,
                lineitemSeq: $scope.ListSeq,
                BlockSeq: $scope.BlockSeq,
                Action: noteAction,
                EmployeeId: localStorageService.get("userProfileData").EmployeeId,
                CodingNote: (typeof $scope.CodingNotes == "undefined") ? "" : $scope.CodingNotes,
                ReconNote: ReconNote,
                ExternalNote: (typeof $scope.ExternalNotes == "undefined") ? "" : $scope.ExternalNotes,
                InternalReconNote: (typeof $scope.InternalReconNotes == "undefined") ? "" : $scope.InternalReconNotes,
                NotificationComment: (typeof $scope.NotificationCommentsNotes == "undefined") ? "" : $scope.NotificationCommentsNotes
            },
            dataType: "json",
            success: function (result) {
                //showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.SavedSuccessMsg);
                showLssNotification('', $scope.Labels.SavedSuccessMsg, 'success');
                window.parent.$("#dialogInvoiceNotes").data("kendoWindow").close();
            },
            error: function (result) {
                showLssMessage($scope.Labels.LegalSolutionsSuite, result.responseText);
            }
        });

    }
    $scope.OpenSelectNotes = function ($event) {
        $event.preventDefault();
        var commentType = "RN";

        var params = { "CommentType": commentType };
        commonLssService.setPopupParameters(params);

        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NoticeLetter.html?POPUP=true";
        //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/NoticeLetter/FRC";
        //commonLssService.showInModalWindow($("#dialogNotice"), $scope.dialogNotice, "Reduction Reason", _url, $(window).width() - 130 + "px", $(window).height() - 50 + "px", null, $scope.onFeeRRpopclose);
        commonLssService.showInModalWindow($("#dialogNotice"), $scope.dialogNotice, $scope.Labels.NoticePopupTitle, _url, $(window).width() - 130 + "px", $(window).height() - 50 + "px", null, $scope.onpopclose);

    }


    $scope.onpopclose = function ()
    {

        if ($scope.ReconsiderationNotes.trim() === "")
        {
            $scope.ReconsiderationNotes = (localStorageService.get("NoticeLetterComment") === null ? "" : localStorageService.get("NoticeLetterComment"));
        }
        else
        {
            $scope.ReconsiderationNotes = $scope.ReconsiderationNotes + " " +  (localStorageService.get("NoticeLetterComment") === null? "":localStorageService.get("NoticeLetterComment"));
        }

        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        //if ($("#dialogNotice") !== undefined && $("#dialogNotice").data("kendoWindow")) {
        //    var dialog = $("#dialogNotice").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialogNotice'></div>").insertAfter("#dlgDummy");
        //}

    }
    $scope.OpenNotificationComment = function ($event) {
        $event.preventDefault();
        var commentType = "NL";
        localStorageService.add("NoticeLetterCommentFromNotes", (typeof $scope.NotificationCommentsNotes == "undefined") ? "" : $scope.NotificationCommentsNotes);

        var params = { "CommentType": commentType };
        commonLssService.setPopupParameters(params);
        var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NoticeLetter.html?POPUP=true";
        commonLssService.showInModalWindow($("#dialogNotice"), $scope.dialogNotice, $scope.Labels.NoticePopupTitle, _url, $(window).width() - 130 + "px", $(window).height() - 50 + "px", null, $scope.onnotificationpopclose);

    }
    $scope.onnotificationpopclose = function () {
        $scope.NotificationCommentsNotes = localStorageService.get("NoticeLetterComment");
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

        //if ($("#dialogNotice") !== undefined && $("#dialogNotice").data("kendoWindow")) {
        //    var dialog = $("#dialogNotice").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialogNotice'></div>").insertAfter("#dlgDummy");
        //}

    }

    $scope.CancelNotes = function () {
        window.parent.$("#dialogInvoiceNotes").data("kendoWindow").close();
    }


    function doHousekeeping() {

        $scope.IntakeNotesReadonly = true;
        if ($scope.Labels.IntakeNotes.toLowerCase().indexOf("view") <= 0)
            $scope.Labels.IntakeNotes = $scope.Labels.IntakeNotes + " " + $scope.Labels.ViewOnly;
        if ($scope.IsResponseCommentExists === "Y") {
            $scope.NotificationResponseReadonly = true;
            $scope.NotificationResponseCommentsNote = $scope.Labels.NotificationResponseCommentsNote + " " + $scope.Labels.ViewOnly;
        }
        else {
            $scope.HideNotificationResponseComments = true;
        }

        if ($scope.IsNotificationCommentExists === "Y" || $scope.IsCCFRExists == "FR") {
            $scope.NotificationCommentReadonly = true;
            $scope.NotificatinoCommentsNote = $scope.Labels.NotificatinoCommentsNote + " " + $scope.Labels.ViewOnly;
        }
        else {
            $scope.HideNotificationComments = true;

        }

        if ($scope.IsResubmitInvoiceCommentExists === "Y") {
            $scope.ResubmitNotesReadonly = true;
            $scope.Labels.ResubmitNotes = $scope.Labels.ResubmitNotes + " " + $scope.Labels.ViewOnly;
        }
        else {
            $scope.HideResubmitNotes = true;
        }

        if ($scope.DisableNotesCompletely) {
            $scope.CodingNotesReadonly = true;
            $scope.CodingNoteText = $scope.Labels.CodingNote + " " + $scope.Labels.ViewOnly;
            $scope.ExternalNotesReadonly = true;
            $scope.ExternalNoteText = $scope.Labels.ExternalNote + " " + $scope.Labels.ViewOnly;
        }
        if ($scope.InvoiceComponent == "RCO" || $scope.InvoiceComponent == "IRE") {
            $scope.CodingNotesReadonly = true;
            $scope.CodingNoteText = $scope.Labels.CodingNote + " " + $scope.Labels.ViewOnly;
            $scope.ExternalNotesReadonly = true;
            $scope.ExternalNoteText = $scope.Labels.ExternalNote + " " + $scope.Labels.ViewOnly;
            $scope.ReconAppealReadonly = true;
            $scope.ReconsiderationAppealNoteText = $scope.Labels.ReconsiderationAppealNote + " " + $scope.Labels.ViewOnly;
            SetFocus('txtReconNotes', 1000, 1);
        }
        else if ($scope.InvoiceComponent == "RES") {
            $scope.HideReconsiderationNote = true;
            $scope.HideIntakeReconNote = true;
            $scope.HideReconAppealNote = true;
            if ($scope.ParentCompanyName.toUpperCase() === "GAIC" || $scope.ParentCompanyName.toUpperCase() === "PMAIC" || $scope.ParentCompanyName.toUpperCase() === "PROGRESSIVE") {
                SetFocus('txtCodingNotes', 500, 1);
            } else {
                SetFocus('txtExternalNotes', 1000, 1);
            }

        }
        else {
            $scope.HideReconsiderationNote = true;
            $scope.HideIntakeReconNote = true;
            $scope.HideReconAppealNote = true;
            $scope.HideNotificationResponseComments = true;
            if ($scope.ParentCompanyName.toUpperCase() === "GAIC" || $scope.ParentCompanyName.toUpperCase() === "PMAIC" || $scope.ParentCompanyName.toUpperCase() === "PROGRESSIVE") {
                SetFocus('txtCodingNotes', 500, 1);
            } else {
                SetFocus('txtExternalNotes', 1000, 1);
            }
        }

    }

    kendo.ui.progress($("#PaneLineItemNotesDiv"), false);

}]);
